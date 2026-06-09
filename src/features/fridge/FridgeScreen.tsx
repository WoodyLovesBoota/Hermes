'use client';

import { Fragment, useEffect, useState, type KeyboardEvent } from 'react';
import { AppScreen } from '@/components/AppScreen/AppScreen';
import { Container } from '@/components/Container/Container';
import { SkillHeader } from '@/components/SkillHeader/SkillHeader';
import { Display } from '@/components/Display/Display';
import { Icon } from '@/components/Icon/Icon';
import { GroupHeader } from '@/components/GroupHeader/GroupHeader';
import { SpeechBubble } from '@/components/SpeechBubble/SpeechBubble';
import { BottomNav } from '@/components/BottomNav/BottomNav';
import { cx } from '@/lib/cx';
import { createFridgeItem, listFridge } from '@/lib/hermes/fridge';
import type { FridgeItem } from '@/lib/hermes/types';
import styles from './FridgeScreen.module.scss';

type Status = 'loading' | 'ready' | 'error';

/** "곧 먹어야 해요" threshold — items expiring within this many days. */
const URGENT_DAYS = 3;

// ---------------------------------------------------------------------------
// UI-only fields the backend doesn't store (freshness / emoji) are derived
// client-side from the real record — same pattern as cart group/src and place
// mood/status (see lib/hermes/types.ts). Items are grouped by `category`.
// ---------------------------------------------------------------------------

/**
 * Calendar days until expiry, relative to `todayUtc` (a UTC-midnight timestamp
 * standing in for today's *local* date). Date-only strings ("YYYY-MM-DD") are
 * read by their literal Y/M/D so the diff is timezone-stable; full timestamps
 * fall back to local date components. null when no/invalid expiry.
 */
function daysLeft(expiresAt: string | undefined, todayUtc: number): number | null {
  if (!expiresAt) return null;
  const dateOnly = /^(\d{4})-(\d{2})-(\d{2})/.exec(expiresAt);
  let expUtc: number;
  if (dateOnly) {
    expUtc = Date.UTC(Number(dateOnly[1]), Number(dateOnly[2]) - 1, Number(dateOnly[3]));
  } else {
    const exp = new Date(expiresAt);
    if (Number.isNaN(exp.getTime())) return null;
    expUtc = Date.UTC(exp.getFullYear(), exp.getMonth(), exp.getDate());
  }
  return Math.round((expUtc - todayUtc) / 86_400_000);
}

const NAME_EMOJI: Array<[RegExp, string]> = [
  [/우유|milk|요거트|요구르트/i, '🥛'],
  [/계란|달걀|egg/i, '🥚'],
  [/두부/, '🍲'],
  [/대파|쪽파|부추/, '🥬'],
  [/배추|양배추|상추|시금치|채소|야채/, '🥬'],
  [/애호박|호박|오이/, '🥒'],
  [/사과|배|과일/, '🍎'],
  [/아보카도/, '🥑'],
  [/당근/, '🥕'],
  [/토마토/, '🍅'],
  [/버섯/, '🍄'],
  [/닭|치킨|chicken/i, '🍗'],
  [/만두/, '🥟'],
  [/새우|shrimp/i, '🍤'],
  [/생선|연어|고등어|fish/i, '🐟'],
  [/소고기|돼지고기|불고기|돼지|고기|beef|pork/i, '🍖'],
  [/김치/, '🥬'],
  [/치즈|cheese/i, '🧀'],
];

function emojiOf(name: string): string {
  for (const [re, e] of NAME_EMOJI) if (re.test(name)) return e;
  return '🧊';
}

// Dairy/produce/drinks are matched before the meat-or-frozen rule so a category
// like "냉동 우유" resolves to 🥛 rather than the 냉동 → 🍖 fallback.
const CATEGORY_EMOJI: Array<[RegExp, string]> = [
  [/유제품|우유|치즈/, '🥛'],
  [/채소|과일|야채/, '🥦'],
  [/음료|주스/, '🥤'],
  [/고기|육류|냉동/, '🍖'],
];

function categoryEmoji(name: string): string {
  for (const [re, e] of CATEGORY_EMOJI) if (re.test(name)) return e;
  return '🍱';
}

type Freshness = 'warn' | 'fresh' | 'ok';
function freshnessOf(d: number | null): Freshness {
  if (d !== null && d <= URGENT_DAYS) return 'warn';
  return d !== null ? 'fresh' : 'ok';
}
const FRESH_CLASS: Record<Freshness, string> = { warn: styles.warn, fresh: styles.fresh, ok: styles.ok };

/** Chip text: 지남 (past due) / 오늘 / D-n for an expiring item, else 신선 / 넉넉. */
function freshLabel(fresh: Freshness, d: number | null): string {
  if (fresh === 'warn' && d !== null) return d < 0 ? '지남' : d === 0 ? '오늘' : `D-${d}`;
  return fresh === 'fresh' ? '신선' : '넉넉';
}

/** Korean subject particle (이/가) for a word, by whether its last syllable has a 받침. */
function subjectParticle(word: string): string {
  const code = word.charCodeAt(word.length - 1);
  if (code >= 0xac00 && code <= 0xd7a3) return (code - 0xac00) % 28 === 0 ? '가' : '이';
  return '이';
}

type Decorated = { it: FridgeItem; d: number | null };

/** One inventory row — emoji + name/qty/note + freshness chip (handoff `.frow`). */
function Row({ item, d }: { item: FridgeItem; d: number | null }) {
  const fresh = freshnessOf(d);
  const rest = item.note ?? '';
  return (
    <div className={styles.frow}>
      <div className={styles.fe}>{emojiOf(item.name)}</div>
      <div className={styles.fi}>
        <div className={styles.fn}>{item.name}</div>
        <div className={styles.fs}>
          {item.quantity ? (
            <>
              <span className={styles.qty}>{item.quantity}</span>
              {rest && ' · '}
              {rest}
            </>
          ) : (
            rest
          )}
        </div>
      </div>
      <span className={cx(styles.fr, FRESH_CLASS[fresh])}>{freshLabel(fresh, d)}</span>
    </div>
  );
}

/** Fridge (teal) — inventory backed by the Hermes `/fridge-items` API. */
export function FridgeScreen() {
  const [items, setItems] = useState<FridgeItem[]>([]);
  const [status, setStatus] = useState<Status>('loading');
  const [error, setError] = useState<string | null>(null);
  const [draft, setDraft] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setStatus('loading');
    setError(null);
    listFridge({ take: 200 }, controller.signal)
      .then((data) => {
        setItems(data);
        setStatus('ready');
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;
        setError(err instanceof Error ? err.message : '냉장고를 불러오지 못했어요.');
        setStatus('error');
      });
    return () => controller.abort();
  }, [reloadKey]);

  async function addItem() {
    const name = draft.trim();
    if (!name) return;
    try {
      const created = await createFridgeItem({ name });
      setItems((prev) => [created, ...prev]); // backend lists newest-first
      // Clear only if the user hasn't typed something new while the POST was in flight.
      setDraft((cur) => (cur.trim() === name ? '' : cur));
    } catch {
      // Leave the draft untouched so the user can retry without losing input.
    }
  }

  function onKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter') {
      e.preventDefault();
      addItem();
    }
  }

  const total = items.length;

  // Derive expiry once per item, against a single "today" so two rows can't
  // straddle local midnight and disagree on what counts as today.
  const now = new Date();
  const todayUtc = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  const decorated: Decorated[] = items.map((it) => ({ it, d: daysLeft(it.expiresAt, todayUtc) }));

  // Expiring-soon (incl. already past due), nearest-first.
  const urgent = decorated
    .filter((x): x is { it: FridgeItem; d: number } => x.d !== null && x.d <= URGENT_DAYS)
    .sort((a, b) => a.d - b.d);
  const urgentIds = new Set(urgent.map((x) => x.it.id));

  // Everything else, grouped by category (keeps insertion order; "기타" fallback).
  const groupMap = new Map<string, Decorated[]>();
  for (const entry of decorated) {
    if (urgentIds.has(entry.it.id)) continue;
    const key = entry.it.category?.trim() || '기타';
    const bucket = groupMap.get(key);
    if (bucket) bucket.push(entry);
    else groupMap.set(key, [entry]);
  }
  const groups = Array.from(groupMap, ([name, list]) => ({ name, list }));

  const urgentNames = urgent.slice(0, 2).map((x) => x.it.name).join('·');

  return (
    <AppScreen screenBackground="var(--bg)">
      <SkillHeader gradient="var(--grad-fridge)" title="냉장고" rightIcon="search" rightLabel="검색" paddingBottom={22} width={720}>
        <Display>
          {status === 'ready' ? (
            <>
              냉장고 안에 {total}개,
              <br />
              대부분 신선해요 ❄️
            </>
          ) : (
            <>
              냉장고 속을
              <br />
              살펴보고 있어요 ❄️
            </>
          )}
        </Display>
      </SkillHeader>

      <Container width={720} className={styles.body}>
        {status === 'loading' && <p className={styles.state}>냉장고를 불러오는 중… 🫒</p>}

        {status === 'error' && (
          <div className={styles.state}>
            <p>{error}</p>
            <button type="button" className={styles.retry} onClick={() => setReloadKey((k) => k + 1)}>
              다시 시도
            </button>
          </div>
        )}

        {status === 'ready' && (
          <>
            {total === 0 && <p className={styles.state}>냉장고가 비어 있어요. 아래에서 담아보세요 ❄️</p>}

            {urgent.length > 0 && (
              <>
                <GroupHeader title="⏰ 곧 먹어야 해요" count={`${urgent.length}개`} />
                <div className={cx(styles.grp, styles.urgent)}>
                  {urgent.map(({ it, d }) => (
                    <Row key={it.id} item={it} d={d} />
                  ))}
                </div>
              </>
            )}

            {groups.map((g, i) => (
              <Fragment key={g.name}>
                <GroupHeader
                  title={`${categoryEmoji(g.name)} ${g.name}`}
                  count={`${g.list.length}개`}
                  spaced={urgent.length > 0 || i > 0}
                />
                <div className={styles.grp}>
                  {g.list.map(({ it, d }) => (
                    <Row key={it.id} item={it} d={d} />
                  ))}
                </div>
              </Fragment>
            ))}

            {urgent.length > 0 && (
              <SpeechBubble className={styles.say}>
                <strong>{urgentNames}</strong>
                {urgent.length > 2 ? ' 등이' : subjectParticle(urgentNames)} 곧 상해요. 오늘 요리에 먼저 쓰면 딱 좋아요 — 식단에 넣어둘까요?
              </SpeechBubble>
            )}

            <div className={styles.add}>
              <input
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={onKeyDown}
                placeholder="냉장고에 넣기… (예: 우유 1L)"
                aria-label="냉장고에 넣기"
              />
              <button type="button" className={styles.addBtn} onClick={addItem}>
                <Icon name="plus" />
                담기
              </button>
            </div>
          </>
        )}
      </Container>

      <BottomNav active="grid" />
    </AppScreen>
  );
}
