'use client';

import { Icon } from '@/components/Icon/Icon';
import type { Collection, CollectionItem } from '@/lib/hermes/collections';
import { feedRoles, feedTime, hostOf } from './roles';
import styles from './BentoView.module.scss';

type Props = {
  collection: Collection;
  items: CollectionItem[];
  onDelete: (item: CollectionItem) => void;
};

const pad2 = (n: number) => String(n).padStart(2, '0');

/**
 * 벤또 뷰 (handoff 1d) — 우선순위가 다른 혼합 콘텐츠.
 * 첫 항목=다크 헤드라인 카드, 다음 2개=중간 카드, 나머지=순번 리스트.
 * 필드 역할은 피드와 같은 규약(tag/제목/본문/date/link)을 쓴다.
 */
export function BentoView({ collection, items, onDelete }: Props) {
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
