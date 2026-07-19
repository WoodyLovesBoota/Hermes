'use client';

import { Icon } from '@/components/Icon/Icon';
import { cx } from '@/lib/cx';
import type { Collection, CollectionItem } from '@/lib/hermes/collections';
import { boardRoles, formatShort } from './roles';
import styles from './BoardView.module.scss';

type Props = {
  collection: Collection;
  items: CollectionItem[];
  onDelete: (item: CollectionItem) => void;
};

const DOT_CLASSES = ['d0', 'd1', 'd2', 'd3', 'd4', 'd5'] as const;

/**
 * 보드(칸반) 뷰 (handoff 1h) — 첫 tag 필드 값이 상태 컬럼이 된다.
 * 컬럼 순서는 아이템 등장 순서, 상태 없는 항목은 마지막 '미분류' 컬럼.
 */
export function BoardView({ collection, items, onDelete }: Props) {
  const roles = boardRoles(collection);

  const columns = new Map<string, CollectionItem[]>();
  for (const item of items) {
    const key = roles.status
      ? String(item.data[roles.status.key] ?? '').trim() || '미분류'
      : '전체';
    const bucket = columns.get(key);
    if (bucket) bucket.push(item);
    else columns.set(key, [item]);
  }
  const ordered = [...columns.entries()].sort((a, b) =>
    a[0] === '미분류' ? 1 : b[0] === '미분류' ? -1 : 0,
  );

  return (
    <div className={styles.board}>
      {ordered.map(([status, columnItems], colIndex) => (
        <section key={status} className={styles.column}>
          <div className={styles.colHead}>
            <span className={cx(styles.dot, styles[DOT_CLASSES[colIndex % DOT_CLASSES.length]])} />
            <span className={styles.colName}>{status}</span>
            <span className={styles.colCount}>{columnItems.length}</span>
          </div>
          {columnItems.map((item) => {
            const subtitle = roles.subtitle
              ? String(item.data[roles.subtitle.key] ?? '').trim()
              : '';
            const link = roles.link ? String(item.data[roles.link.key] ?? '').trim() : '';
            const badges = roles.badges
              .map((f) => formatShort(f, item.data[f.key]))
              .filter(Boolean);
            return (
              <article key={item.id} className={styles.card}>
                <div className={styles.cardHead}>
                  <div className={styles.title}>
                    {String(item.data[roles.title.key] ?? '') || '—'}
                  </div>
                  <button
                    type="button"
                    className={styles.del}
                    onClick={() => onDelete(item)}
                    aria-label="삭제"
                  >
                    <Icon name="close" size={13} />
                  </button>
                </div>
                {subtitle && <div className={styles.subtitle}>{subtitle}</div>}
                {(badges.length > 0 || link) && (
                  <div className={styles.badges}>
                    {badges.map((b, i) => (
                      <span key={i} className={styles.badge}>
                        {b}
                      </span>
                    ))}
                    {link && (
                      <a className={styles.link} href={link} target="_blank" rel="noreferrer">
                        링크
                        <Icon name="external" size={11} />
                      </a>
                    )}
                  </div>
                )}
              </article>
            );
          })}
        </section>
      ))}
    </div>
  );
}
