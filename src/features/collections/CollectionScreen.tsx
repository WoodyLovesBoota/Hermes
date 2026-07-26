'use client';

import { useEffect, useMemo, useState, type CSSProperties } from 'react';
import { AppScreen, RouteBody, Board, SpanAll, type Accent } from '@/components/AppScreen/AppScreen';
import { SkillHeader } from '@/components/SkillHeader/SkillHeader';
import { Display } from '@/components/Display/Display';
import { Icon } from '@/components/Icon/Icon';
import { cx } from '@/lib/cx';
import { toast } from '@/lib/toast';
import {
  asView,
  deleteItem,
  listItems,
  updateItem,
  VIEW_LABELS,
  type Collection,
  type CollectionItem,
  type ViewType,
} from '@/lib/hermes/collections';
import { collectionAccent, collectionEmoji, useCollections } from './CollectionsProvider';
import { FieldValue } from './FieldValue';
import { AdaptiveView } from './views/AdaptiveView';
import { BentoView } from './views/BentoView';
import { BoardView } from './views/BoardView';
import { ChecklistView } from './views/ChecklistView';
import { DashboardView } from './views/DashboardView';
import { FeedView } from './views/FeedView';
import { StepsView } from './views/StepsView';
import { boardRoles, checklistRoles, dashboardRoles, stepsRoles } from './views/roles';
import styles from './CollectionScreen.module.scss';

type Status = 'loading' | 'ready' | 'error';

const PAGE_SIZE = 30;

/** 카드 뷰 규약: image 필드가 있으면 상단 이미지, 첫 text 필드가 제목. */
function cardRoles(collection: Collection) {
  const fields = collection.schema.fields;
  const image = fields.find((f) => f.type === 'image');
  const title = fields.find((f) => f.type === 'text');
  const rest = fields.filter((f) => f !== image && f !== title);
  return { image, title, rest };
}

/**
 * 메타데이터 기반 동적 컬렉션 화면 — 모든 동적 탭이 이 컴포넌트 하나로 렌더된다.
 * schema 만 보고 테이블/카드 뷰, 검색(?q=), 정렬(컬럼 클릭), 더 보기 페이지네이션,
 * 삭제(확인 다이얼로그)를 제공한다. SSE 아이템 이벤트가 오면 목록을 리페치한다.
 */
export function CollectionScreen({
  name,
  initialCollection,
  initialItems,
  initialTotal,
}: {
  name: string;
  initialCollection?: Collection;
  initialItems?: CollectionItem[];
  initialTotal?: number;
}) {
  const { collections, error: listError, lastEvent } = useCollections();

  const index = collections?.findIndex((c) => c.name === name) ?? -1;
  const collection = index >= 0 ? collections![index] : initialCollection;

  const [items, setItems] = useState<CollectionItem[]>(initialItems ?? []);
  const [total, setTotal] = useState(initialTotal ?? initialItems?.length ?? 0);
  const [status, setStatus] = useState<Status>(initialItems ? 'ready' : 'loading');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [draft, setDraft] = useState('');
  const [q, setQ] = useState('');
  const [sort, setSort] = useState<{ key: string; order: 'asc' | 'desc' }>({
    key: 'created_at',
    order: 'desc',
  });
  const [offset, setOffset] = useState(0);
  const [reloadKey, setReloadKey] = useState(0);

  // 검색 입력 디바운스 → q 반영 시 첫 페이지부터.
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setQ(draft.trim());
      setOffset(0);
    }, 300);
    return () => window.clearTimeout(timer);
  }, [draft]);

  // 목록 페치. offset 0 이면 교체, 아니면 append (더 보기).
  useEffect(() => {
    const controller = new AbortController();
    if (offset === 0) setStatus('loading');
    listItems(name, { limit: PAGE_SIZE, offset, q: q || undefined, sort: sort.key, order: sort.order }, controller.signal)
      .then((page) => {
        setTotal(page.total);
        setItems((prev) => (offset === 0 ? page.items : [...prev, ...page.items]));
        setStatus('ready');
        setErrorMsg(null);
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;
        setErrorMsg(err instanceof Error ? err.message : '목록을 불러오지 못했어요.');
        setStatus('error');
      });
    return () => controller.abort();
  }, [name, q, sort, offset, reloadKey]);

  // SSE: 이 컬렉션의 아이템 변경이면 첫 페이지부터 리페치 (간단·확실).
  useEffect(() => {
    if (!lastEvent || lastEvent.collection !== name) return;
    if (!lastEvent.type.startsWith('item')) return;
    setOffset(0);
    setReloadKey((k) => k + 1);
  }, [lastEvent, name]);

  async function onDelete(item: CollectionItem) {
    const roles = collection ? cardRoles(collection) : null;
    const label = roles?.title ? String(item.data[roles.title.key] ?? '이 항목') : '이 항목';
    if (!window.confirm(`"${label}" 을(를) 삭제할까요?`)) return;

    const prev = items;
    setItems((cur) => cur.filter((i) => i.id !== item.id)); // 낙관적 제거
    setTotal((t) => t - 1);
    try {
      await deleteItem(name, item.id);
      toast('삭제했어요 ✓');
    } catch {
      setItems(prev);
      setTotal((t) => t + 1);
      toast('삭제에 실패했어요. 다시 시도해주세요.');
    }
  }

  async function onToggle(item: CollectionItem, next: boolean) {
    const doneKey = collection ? checklistRoles(collection).done?.key : undefined;
    if (!doneKey) return;
    const prev = items;
    setItems((cur) =>
      cur.map((i) => (i.id === item.id ? { ...i, data: { ...i.data, [doneKey]: next } } : i)),
    ); // 낙관적 토글 — 실패 시 되돌린다
    try {
      await updateItem(name, item.id, { [doneKey]: next });
    } catch {
      setItems(prev);
      toast('변경에 실패했어요. 다시 시도해주세요.');
    }
  }

  function toggleSort(key: string) {
    setOffset(0);
    setSort((cur) =>
      cur.key === key ? { key, order: cur.order === 'asc' ? 'desc' : 'asc' } : { key, order: 'asc' },
    );
  }

  const accent: Accent = collectionAccent(Math.max(index, 0));
  const roles = useMemo(() => (collection ? cardRoles(collection) : null), [collection]);

  // 컬렉션 목록이 아직 로딩 중이거나, 삭제된 컬렉션 URL 로 들어온 경우.
  if (!collection) {
    return (
      <AppScreen accent="brand">
        <SkillHeader title="스킬" rightIcon="refresh" rightLabel="새로고침">
          <Display>{collections === null && !listError ? '불러오는 중…' : '없는 컬렉션이에요'}</Display>
        </SkillHeader>
        <RouteBody>
          <Board cols={1}>
            {collections !== null && (
              <p className={styles.state}>
                이 탭은 삭제되었거나 아직 만들어지지 않았어요. 스킬 탭에서 다시 골라주세요.
              </p>
            )}
          </Board>
        </RouteBody>
      </AppScreen>
    );
  }

  // 스킬이 고른 레이아웃. 필수 필드(대시보드=number, 보드=tag, 스텝=steps text)가
  // 없으면 렌더 가능한 카드 뷰로 폴백해 화면이 비지 않게 한다.
  const requested = asView(collection.schema.default_view);
  const view: ViewType =
    (requested === 'dashboard' && !dashboardRoles(collection).hero) ||
    (requested === 'board' && !boardRoles(collection).status) ||
    (requested === 'steps' && !stepsRoles(collection).steps)
      ? 'card'
      : requested;
  const fields = collection.schema.fields;
  const canLoadMore = items.length < total;

  const checklistDone = view === 'checklist' ? checklistRoles(collection).done : undefined;
  const doneCount = checklistDone
    ? items.filter((i) => Boolean(i.data[checklistDone.key])).length
    : null;
  const showToolbar = view !== 'bento' && view !== 'dashboard';

  return (
    <AppScreen accent={accent}>
      <SkillHeader
        title={collection.display_name}
        rightIcon="refresh"
        rightLabel="새로고침"
        onRight={() => {
          setOffset(0);
          setReloadKey((k) => k + 1);
        }}
      >
        <Display>
          {collectionEmoji(collection.icon)} {collection.display_name}
        </Display>
        <div className={styles.meta}>
          총 {total}개{doneCount !== null && ` · ${doneCount}개 완료`} · {VIEW_LABELS[view]} 뷰
        </div>
        {doneCount !== null && items.length > 0 && (
          <div className={styles.headTrack}>
            <span
              className={styles.headFill}
              style={{ '--w': `${Math.round((doneCount / items.length) * 100)}%` } as CSSProperties}
            />
          </div>
        )}
      </SkillHeader>

      <RouteBody>
        <Board cols={1}>
          {showToolbar && (
            <div className={styles.toolbar}>
              <div className={styles.search}>
                <Icon name="search" size={18} />
                <input
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  placeholder="검색…"
                  aria-label={`${collection.display_name} 검색`}
                />
              </div>
            </div>
          )}

          {status === 'loading' && <p className={styles.state}>불러오는 중… ⏳</p>}

          {status === 'error' && (
            <div className={styles.state}>
              <p>{errorMsg}</p>
              <button
                type="button"
                className={styles.retry}
                onClick={() => {
                  setOffset(0);
                  setReloadKey((k) => k + 1);
                }}
              >
                다시 시도
              </button>
            </div>
          )}

          {status === 'ready' && items.length === 0 && (
            <p className={styles.state}>
              {q ? `"${q}" 검색 결과가 없어요.` : '아직 저장된 항목이 없어요. 텔레그램에서 차를로스에게 부탁해보세요 🙂'}
            </p>
          )}

          {status === 'ready' && items.length > 0 && view === 'table' && (
            <div className={styles.tableWrap}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    {fields.map((f) => (
                      <th
                        key={f.key}
                        className={cx(f.type === 'number' && styles.thNum)}
                        aria-sort={sort.key === f.key ? (sort.order === 'asc' ? 'ascending' : 'descending') : undefined}
                      >
                        <button type="button" onClick={() => toggleSort(f.key)}>
                          {f.label}
                          {sort.key === f.key && <span className={styles.dir}>{sort.order === 'asc' ? '↑' : '↓'}</span>}
                        </button>
                      </th>
                    ))}
                    <th className={styles.thDel} aria-label="삭제" />
                  </tr>
                </thead>
                <tbody>
                  {items.map((item) => (
                    <tr key={item.id}>
                      {fields.map((f) => (
                        <td key={f.key}>
                          <FieldValue field={f} value={item.data[f.key]} />
                        </td>
                      ))}
                      <td className={styles.tdDel}>
                        <button type="button" className={styles.delBtn} onClick={() => onDelete(item)} aria-label="삭제">
                          <Icon name="close" size={15} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {status === 'ready' && items.length > 0 && view === 'card' && roles && (
            <SpanAll>
              <div className={styles.cards}>
                {items.map((item) => (
                  <article key={item.id} className={styles.card}>
                    {roles.image && item.data[roles.image.key] ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        className={styles.cardImg}
                        src={String(item.data[roles.image.key])}
                        alt=""
                        loading="lazy"
                      />
                    ) : null}
                    <div className={styles.cardBody}>
                      <div className={styles.cardTitle}>
                        {roles.title ? (
                          <FieldValue field={roles.title} value={item.data[roles.title.key]} />
                        ) : (
                          '항목'
                        )}
                      </div>
                      {roles.rest.map((f) =>
                        item.data[f.key] === null || item.data[f.key] === undefined || item.data[f.key] === '' ? null : (
                          <div key={f.key} className={styles.cardRow}>
                            <span className={styles.cardLabel}>{f.label}</span>
                            <FieldValue field={f} value={item.data[f.key]} />
                          </div>
                        ),
                      )}
                    </div>
                    <button type="button" className={styles.delBtn} onClick={() => onDelete(item)} aria-label="삭제">
                      <Icon name="close" size={15} />
                    </button>
                  </article>
                ))}
              </div>
            </SpanAll>
          )}

          {status === 'ready' && items.length > 0 && view === 'checklist' && (
            <SpanAll>
              <ChecklistView
                collection={collection}
                items={items}
                onToggle={onToggle}
                onDelete={onDelete}
              />
            </SpanAll>
          )}

          {status === 'ready' && items.length > 0 && view === 'feed' && (
            <SpanAll>
              <FeedView collection={collection} items={items} onDelete={onDelete} />
            </SpanAll>
          )}

          {status === 'ready' && items.length > 0 && view === 'board' && (
            <SpanAll>
              <BoardView collection={collection} items={items} onDelete={onDelete} />
            </SpanAll>
          )}

          {status === 'ready' && items.length > 0 && view === 'bento' && (
            <SpanAll>
              <BentoView collection={collection} items={items} onDelete={onDelete} />
            </SpanAll>
          )}

          {status === 'ready' && items.length > 0 && view === 'dashboard' && (
            <SpanAll>
              <DashboardView collection={collection} items={items} />
            </SpanAll>
          )}

          {status === 'ready' && items.length > 0 && view === 'steps' && (
            <SpanAll>
              <StepsView collection={collection} items={items} onDelete={onDelete} />
            </SpanAll>
          )}

          {status === 'ready' && items.length > 0 && view === 'adaptive' && (
            <SpanAll>
              <AdaptiveView collection={collection} items={items} onDelete={onDelete} />
            </SpanAll>
          )}

          {status === 'ready' && canLoadMore && (
            <button type="button" className={styles.more} onClick={() => setOffset(items.length)}>
              더 보기 ({items.length} / {total})
            </button>
          )}
        </Board>
      </RouteBody>
    </AppScreen>
  );
}
