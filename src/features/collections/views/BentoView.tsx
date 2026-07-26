'use client';

import { Icon } from '@/components/Icon/Icon';
import type { Collection, CollectionField, CollectionItem } from '@/lib/hermes/collections';
import { feedRoles, feedTime, hostOf } from './roles';
import styles from './BentoView.module.scss';

type Props = {
  collection: Collection;
  items: CollectionItem[];
  onDelete: (item: CollectionItem) => void;
};

const pad2 = (n: number) => String(n).padStart(2, '0');
const REGION_ORDER = ['한국', '글로벌', '싱가포르'];

function fieldByKey(collection: Collection, key: string): CollectionField | undefined {
  return collection.schema.fields.find((field) => field.key === key);
}

function valueOf(item: CollectionItem, field?: CollectionField) {
  return field ? String(item.data[field.key] ?? '').trim() : '';
}

function rankOf(item: CollectionItem, field?: CollectionField) {
  const rank = Number(field ? item.data[field.key] : Number.NaN);
  return Number.isFinite(rank) ? rank : 999;
}

function isRegionalNews(collection: Collection, items: CollectionItem[]) {
  const hasShape = ['region', 'rank', 'title', 'summary', 'url'].every((key) => fieldByKey(collection, key));
  const regions = new Set(items.map((item) => valueOf(item, fieldByKey(collection, 'region'))).filter(Boolean));
  return hasShape && regions.size > 1;
}

function regionIndex(region: string) {
  const index = REGION_ORDER.indexOf(region);
  return index === -1 ? REGION_ORDER.length : index;
}

/** 지역별 뉴스 벤또 — 한국/글로벌/싱가포르를 동등한 3개 섹션으로 나누고, 각 섹션 안에서만 1~3위 위계를 만든다. */
function RegionalNewsBento({ collection, items, onDelete }: Props) {
  const region = fieldByKey(collection, 'region');
  const rank = fieldByKey(collection, 'rank');
  const title = fieldByKey(collection, 'title');
  const summary = fieldByKey(collection, 'summary');
  const source = fieldByKey(collection, 'source');
  const url = fieldByKey(collection, 'url');
  const publishedAt = fieldByKey(collection, 'published_at') ?? fieldByKey(collection, 'retrieved_at');
  const category = fieldByKey(collection, 'category');

  const grouped = Array.from(
    items.reduce((map, item) => {
      const key = valueOf(item, region) || '기타';
      const next = map.get(key) ?? [];
      next.push(item);
      map.set(key, next);
      return map;
    }, new Map<string, CollectionItem[]>()),
  )
    .sort(([a], [b]) => regionIndex(a) - regionIndex(b) || a.localeCompare(b, 'ko-KR'))
    .map(([name, groupItems]) => [
      name,
      groupItems.sort((a, b) => rankOf(a, rank) - rankOf(b, rank) || a.created_at.localeCompare(b.created_at)),
    ] as const);

  return (
    <div className={styles.regionalBento}>
      {grouped.map(([name, groupItems]) => {
        const lead = groupItems[0];
        const rest = groupItems.slice(1, 3);
        const leadUrl = valueOf(lead, url);
        return (
          <section key={name} className={styles.regionPanel}>
            <div className={styles.regionHead}>
              <div>
                <span className={styles.regionEyebrow}>지역 브리핑</span>
                <h2>{name}</h2>
              </div>
              <span className={styles.regionCount}>{groupItems.length}개</span>
            </div>

            <article className={styles.regionLead}>
              <div className={styles.regionLeadTop}>
                <span className={styles.regionRank}>01</span>
                {valueOf(lead, category) && <span className={styles.category}>{valueOf(lead, category)}</span>}
              </div>
              <h3>{valueOf(lead, title) || '—'}</h3>
              {valueOf(lead, summary) && <p>{valueOf(lead, summary)}</p>}
              <div className={styles.regionMeta}>
                <span>{valueOf(lead, source) || (leadUrl ? hostOf(leadUrl) : '출처 미상')}</span>
                <span>{feedTime(publishedAt ? lead.data[publishedAt.key] ?? lead.created_at : lead.created_at)}</span>
              </div>
              <div className={styles.regionActions}>
                {leadUrl && (
                  <a href={leadUrl} target="_blank" rel="noreferrer">
                    원문 <Icon name="external" size={12} />
                  </a>
                )}
                <button type="button" onClick={() => onDelete(lead)} aria-label="삭제">
                  <Icon name="close" size={13} />
                </button>
              </div>
            </article>

            <div className={styles.regionList}>
              {rest.map((item, index) => {
                const itemUrl = valueOf(item, url);
                return (
                  <article key={item.id} className={styles.regionItem}>
                    <span className={styles.regionItemRank}>{pad2(index + 2)}</span>
                    <div className={styles.regionItemBody}>
                      <h3>{valueOf(item, title) || '—'}</h3>
                      <p>{valueOf(item, summary)}</p>
                      <div className={styles.regionMeta}>
                        <span>{valueOf(item, source) || (itemUrl ? hostOf(itemUrl) : '출처 미상')}</span>
                        {valueOf(item, category) && <span>{valueOf(item, category)}</span>}
                      </div>
                    </div>
                    <div className={styles.regionItemActions}>
                      {itemUrl && (
                        <a href={itemUrl} target="_blank" rel="noreferrer" aria-label="원문 열기">
                          <Icon name="external" size={13} />
                        </a>
                      )}
                      <button type="button" onClick={() => onDelete(item)} aria-label="삭제">
                        <Icon name="close" size={13} />
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        );
      })}
    </div>
  );
}

/**
 * 벤또 뷰 (handoff 1d) — 우선순위가 다른 혼합 콘텐츠.
 * 지역/순번 필드가 있는 뉴스는 지역별 섹션으로 나누고, 일반 벤또는 기존처럼 첫 항목=헤드라인으로 렌더한다.
 */
export function BentoView({ collection, items, onDelete }: Props) {
  if (isRegionalNews(collection, items)) {
    return <RegionalNewsBento collection={collection} items={items} onDelete={onDelete} />;
  }

  const roles = feedRoles(collection);
  const [hero, ...rest] = items;
  const smalls = rest.slice(0, 2);
  const listRows = rest.slice(2);

  const titleOf = (item: CollectionItem) => String(item.data[roles.title.key] ?? '') || '—';
  const tagOf = (item: CollectionItem) =>
    roles.tag ? String(item.data[roles.tag.key] ?? '').trim() : '';
  const metaOf = (item: CollectionItem) => {
    const link = roles.link ? String(item.data[roles.link.key] ?? '').trim() : '';
    const when = feedTime(roles.date ? item.data[roles.date.key] ?? item.created_at : item.created_at);
    return link ? `${hostOf(link)} · ${when}` : when;
  };

  return (
    <div className={styles.bento}>
      <article className={styles.hero}>
        <div className={styles.heroHead}>
          <span className={styles.heroChip}>01 · 헤드라인</span>
          {tagOf(hero) && <span className={styles.heroTag}>{tagOf(hero)}</span>}
        </div>
        <div className={styles.heroTitle}>{titleOf(hero)}</div>
        <div className={styles.heroMeta}>{metaOf(hero)}</div>
      </article>

      {smalls.map((item, i) => (
        <article key={item.id} className={styles.small}>
          <span className={styles.smallLabel}>
            {pad2(i + 2)}
            {tagOf(item) && ` · ${tagOf(item)}`}
          </span>
          <div className={styles.smallTitle}>{titleOf(item)}</div>
          <div className={styles.smallMeta}>{metaOf(item)}</div>
        </article>
      ))}

      {listRows.length > 0 && (
        <div className={styles.list}>
          {listRows.map((item, i) => (
            <div key={item.id} className={styles.listRow}>
              <span className={styles.listIndex}>{pad2(i + 2 + smalls.length)}</span>
              <span className={styles.listTitle}>{titleOf(item)}</span>
              <button
                type="button"
                className={styles.del}
                onClick={() => onDelete(item)}
                aria-label="삭제"
              >
                <Icon name="close" size={13} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
