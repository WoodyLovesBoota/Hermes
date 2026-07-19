'use client';

import { Icon } from '@/components/Icon/Icon';
import { cx } from '@/lib/cx';
import type { Collection, CollectionItem } from '@/lib/hermes/collections';
import { checklistRoles, formatShort } from './roles';
import styles from './ChecklistView.module.scss';

type Props = {
  collection: Collection;
  items: CollectionItem[];
  onToggle: (item: CollectionItem, next: boolean) => void;
  onDelete: (item: CollectionItem) => void;
};

/**
 * 체크리스트 뷰 (handoff 1e) — tag 필드로 섹션을 나누고, boolean 필드를
 * 체크박스 탭으로 토글한다. boolean 필드가 없으면 체크박스 없이 목록만 그린다.
 */
export function ChecklistView({ collection, items, onToggle, onDelete }: Props) {
  const roles = checklistRoles(collection);

  const groups = new Map<string, CollectionItem[]>();
  for (const item of items) {
    const key = roles.group ? String(item.data[roles.group.key] ?? '').trim() || '기타' : '';
    const bucket = groups.get(key);
    if (bucket) bucket.push(item);
    else groups.set(key, [item]);
  }
  // '기타'(그룹 값 없는 항목)는 항상 마지막 섹션으로.
  const sections = [...groups.entries()].sort((a, b) =>
    a[0] === '기타' ? 1 : b[0] === '기타' ? -1 : 0,
  );

  return (
    <div className={styles.checklist}>
      {sections.map(([label, groupItems]) => (
        <section key={label || '_all'} className={styles.section}>
          {label && <div className={styles.groupLabel}>{label}</div>}
          <div className={styles.card}>
            {groupItems.map((item) => {
              const done = roles.done ? Boolean(item.data[roles.done.key]) : false;
              const badge = roles.badge ? formatShort(roles.badge, item.data[roles.badge.key]) : '';
              return (
                <div key={item.id} className={cx(styles.row, done && styles.done)}>
                  {roles.done && (
                    <button
                      type="button"
                      className={styles.checkbox}
                      aria-pressed={done}
                      aria-label={done ? '완료 해제' : '완료로 표시'}
                      onClick={() => onToggle(item, !done)}
                    >
                      {done && <Icon name="check" size={14} />}
                    </button>
                  )}
                  <span className={styles.label}>
                    {String(item.data[roles.label.key] ?? '') || '—'}
                  </span>
                  {badge && <span className={styles.badge}>{badge}</span>}
                  <button
                    type="button"
                    className={styles.del}
                    onClick={() => onDelete(item)}
                    aria-label="삭제"
                  >
                    <Icon name="close" size={14} />
                  </button>
                </div>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
}
