'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { AppScreen, RouteBody, Board, SpanAll, type Accent } from '@/components/AppScreen/AppScreen';
import { SkillHeader } from '@/components/SkillHeader/SkillHeader';
import { Display } from '@/components/Display/Display';
import { cx } from '@/lib/cx';
import { toast } from '@/lib/toast';
import { deleteItem, getItem, type CollectionItem } from '@/lib/hermes/collections';
import { collectionAccent, collectionEmoji, useCollections } from './CollectionsProvider';
import { formatShort, hostOf, parseChips, parseSteps, stepsRoles } from './views/roles';
import styles from './StepsDetailScreen.module.scss';

type Status = 'loading' | 'ready' | 'error';

/**
 * 스텝 뷰 상세 화면 (handoff 1i) — `/c/{name}/{id}`.
 * 목록(StepsView)에서 레시피를 탭하면 들어오는 화면: 히어로에 제목 + 메타 필,
 * 본문에 재료 칩 카드 → 번호 타임라인(마지막 스텝은 ✓ 완성 카드) → 메모.
 */
export function StepsDetailScreen({ name, id }: { name: string; id: string }) {
  const router = useRouter();
  const { collections } = useCollections();
  const index = collections?.findIndex((c) => c.name === name) ?? -1;
  const collection = index >= 0 ? collections![index] : undefined;

  const [item, setItem] = useState<CollectionItem | null>(null);
  const [status, setStatus] = useState<Status>('loading');
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setStatus('loading');
    getItem(name, id, controller.signal)
      .then((it) => {
        setItem(it);
        setStatus('ready');
      })
      .catch(() => {
        if (!controller.signal.aborted) setStatus('error');
      });
    return () => controller.abort();
  }, [name, id, reloadKey]);

  const accent: Accent = collectionAccent(Math.max(index, 0));
  const roles = collection ? stepsRoles(collection) : null;

  const title =
    item && roles ? String(item.data[roles.title.key] ?? '') || '이름 없는 항목' : '';
  const steps = item && roles?.steps ? parseSteps(item.data[roles.steps.key]) : [];
  const chips = item && roles?.ingredients ? parseChips(item.data[roles.ingredients.key]) : [];
  const note = item && roles?.note ? String(item.data[roles.note.key] ?? '').trim() : '';
  const link = item && roles?.link ? String(item.data[roles.link.key] ?? '').trim() : '';

  async function onDelete() {
    if (!item) return;
    if (!window.confirm(`"${title}" 을(를) 삭제할까요?`)) return;
    try {
      await deleteItem(name, item.id);
      toast('삭제했어요 ✓');
      router.push(`/c/${name}`);
    } catch {
      toast('삭제에 실패했어요. 다시 시도해주세요.');
    }
  }

  return (
    <AppScreen accent={accent}>
      <SkillHeader
        title={collection?.display_name ?? '스킬'}
        backHref={`/c/${name}`}
        rightIcon="refresh"
        rightLabel="새로고침"
        onRight={() => setReloadKey((k) => k + 1)}
      >
        <Display>
          {collectionEmoji(collection?.icon)} {status === 'ready' ? title : '불러오는 중…'}
        </Display>
        {status === 'ready' && item && roles && (
          <div className={styles.pills}>
            {steps.length > 0 && <span className={styles.pill}>{steps.length} 스텝</span>}
            {roles.numbers.map((f) => {
              const v = formatShort(f, item.data[f.key]);
              return v ? (
                <span key={f.key} className={styles.pill}>
                  {f.label} {v}
                </span>
              ) : null;
            })}
            {link && (
              <a className={styles.pill} href={link} target="_blank" rel="noreferrer">
                {hostOf(link)} ↗
              </a>
            )}
          </div>
        )}
      </SkillHeader>

      <RouteBody>
        <Board cols={1}>
          {status === 'loading' && <p className={styles.state}>불러오는 중… ⏳</p>}

          {status === 'error' && (
            <div className={styles.state}>
              <p>항목을 찾을 수 없어요. 삭제되었을 수 있어요.</p>
              <button
                type="button"
                className={styles.retry}
                onClick={() => setReloadKey((k) => k + 1)}
              >
                다시 시도
              </button>
            </div>
          )}

          {status === 'ready' && item && (
            <SpanAll>
              {chips.length > 0 && (
                <div className={styles.infoCard}>
                  <div className={styles.infoLabel}>{roles?.ingredients?.label ?? '재료'}</div>
                  <div className={styles.chips}>
                    {chips.map((c, i) => (
                      <span key={i} className={styles.chip}>
                        {c}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {steps.length > 0 && (
                <div className={styles.timeline}>
                  <span className={styles.line} aria-hidden />
                  {steps.map((step, i) => {
                    const last = steps.length >= 2 && i === steps.length - 1;
                    return (
                      <div key={i} className={styles.step}>
                        <span className={cx(styles.num, last && styles.numDone)}>
                          {last ? '✓' : i + 1}
                        </span>
                        <div className={cx(styles.stepCard, last && styles.stepCardDone)}>
                          {step}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {note && (
                <div className={styles.infoCard}>
                  <div className={styles.infoLabel}>{roles?.note?.label ?? '메모'}</div>
                  <div className={styles.noteText}>💡 {note}</div>
                </div>
              )}

              <button type="button" className={styles.delete} onClick={onDelete}>
                이 항목 삭제
              </button>
            </SpanAll>
          )}
        </Board>
      </RouteBody>
    </AppScreen>
  );
}
