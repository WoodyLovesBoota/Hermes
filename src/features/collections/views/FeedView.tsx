'use client';

import { Icon } from '@/components/Icon/Icon';
import { cx } from '@/lib/cx';
import type { Collection, CollectionItem } from '@/lib/hermes/collections';
import { feedRoles, feedTime, hostOf } from './roles';
import styles from './FeedView.module.scss';

type Props = {
  collection: Collection;
  items: CollectionItem[];
  onDelete: (item: CollectionItem) => void;
};

/** tag 값별로 칩 색을 고정 배정 (해시 → 6색 순환). */
const CHIP_CLASSES = ['c0', 'c1', 'c2', 'c3', 'c4', 'c5'] as const;

export function chipClass(value: string): (typeof CHIP_CLASSES)[number] {
  let hash = 0;
  for (const ch of value) hash = (hash * 31 + ch.codePointAt(0)!) % 997;
  return CHIP_CLASSES[hash % CHIP_CLASSES.length];
}

/**
 * 피드 뷰 (handoff 1f) — 시간순 스크랩/읽을거리. tag=칩, 첫 text=제목,
 * 둘째 text=본문, date(없으면 created_at)=시각, link=출처.
 */
export function FeedView({ collection, items, onDelete }: Props) {
  const roles = feedRoles(collection);

  return (
    <div className={styles.feed}>
      {items.map((item) => {
        const tag = roles.tag ? String(item.data[roles.tag.key] ?? '').trim() : '';
        const body = roles.body ? String(item.data[roles.body.key] ?? '').trim() : '';
        const link = roles.link ? String(item.data[roles.link.key] ?? '').trim() : '';
        const when = feedTime(roles.date ? item.data[roles.date.key] ?? item.created_at : item.created_at);
        return (
          <article key={item.id} className={styles.card}>
            <div className={styles.head}>
              {tag && <span className={cx(styles.chip, styles[chipClass(tag)])}>{tag}</span>}
              <span className={styles.time}>{when}</span>
              <button
                type="button"
                className={styles.del}
                onClick={() => onDelete(item)}
                aria-label="삭제"
              >
                <Icon name="close" size={13} />
              </button>
            </div>
            <div className={styles.title}>{String(item.data[roles.title.key] ?? '') || '—'}</div>
            {body && <p className={styles.body}>{body}</p>}
            {link && (
              <a className={styles.source} href={link} target="_blank" rel="noreferrer">
                📎 {hostOf(link)}
              </a>
            )}
          </article>
        );
      })}
    </div>
  );
}
