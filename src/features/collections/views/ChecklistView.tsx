'use client';

import { Icon } from '@/components/Icon/Icon';
import { cx } from '@/lib/cx';
import type { Collection, CollectionField, CollectionItem } from '@/lib/hermes/collections';
import { checklistRoles, formatShort, hostOf } from './roles';
import styles from './ChecklistView.module.scss';

type Props = {
  collection: Collection;
  items: CollectionItem[];
  onToggle: (item: CollectionItem, next: boolean) => void;
  onDelete: (item: CollectionItem) => void;
};

function fieldByKey(collection: Collection, key: string): CollectionField | undefined {
  return collection.schema.fields.find((field) => field.key === key);
}

function textOf(item: CollectionItem, field?: CollectionField) {
  return field ? String(item.data[field.key] ?? '').trim() : '';
}

/** 장바구니 전용 체크리스트 — 카테고리별 선반, 구매 완료 진행률, 수량/단위/구매처/링크를 한 줄에서 바로 보여준다. */
function ShoppingCartView({ collection, items, onToggle, onDelete }: Props) {
  const name = fieldByKey(collection, 'name');
  const quantity = fieldByKey(collection, 'quantity');
  const unit = fieldByKey(collection, 'unit');
  const store = fieldByKey(collection, 'store');
  const url = fieldByKey(collection, 'url');
  const category = fieldByKey(collection, 'category');
  const checked = fieldByKey(collection, 'checked');
  const note = fieldByKey(collection, 'note');
  const doneCount = checked ? items.filter((item) => Boolean(item.data[checked.key])).length : 0;

  const sections = Array.from(
    items.reduce((map, item) => {
      const key = textOf(item, category) || '기타';
      const bucket = map.get(key) ?? [];
      bucket.push(item);
      map.set(key, bucket);
      return map;
    }, new Map<string, CollectionItem[]>()),
  ).sort(([a], [b]) => (a === '기타' ? 1 : b === '기타' ? -1 : a.localeCompare(b, 'ko-KR')));

  return (
    <div className={styles.cartView}>
      <section className={styles.cartHero}>
        <div>
          <span>장바구니 현황</span>
          <h2>{items.length}개 중 {doneCount}개 완료</h2>
          <p>카테고리별로 쓸어 담고, 산 것은 바로 체크한다이.</p>
        </div>
        <strong>{items.length > 0 ? Math.round((doneCount / items.length) * 100) : 0}%</strong>
      </section>

      {sections.map(([label, groupItems]) => (
        <section key={label} className={styles.cartSection}>
          <div className={styles.cartSectionHead}>
            <h3>{label}</h3>
            <span>{groupItems.length}개</span>
          </div>
          <div className={styles.cartGrid}>
            {groupItems.map((item) => {
              const done = checked ? Boolean(item.data[checked.key]) : false;
              const link = textOf(item, url);
              const qty = [textOf(item, quantity), textOf(item, unit)].filter(Boolean).join(' ');
              return (
                <article key={item.id} className={cx(styles.cartItem, done && styles.done)}>
                  {checked && (
                    <button
                      type="button"
                      className={styles.cartCheck}
                      aria-pressed={done}
                      aria-label={done ? '구매완료 해제' : '구매완료로 표시'}
                      onClick={() => onToggle(item, !done)}
                    >
                      {done && <Icon name="check" size={14} />}
                    </button>
                  )}
                  <div className={styles.cartBody}>
                    <h4>{textOf(item, name) || '—'}</h4>
                    <div className={styles.cartMeta}>
                      {qty && <span>{qty}</span>}
                      {textOf(item, store) && <span>{textOf(item, store)}</span>}
                    </div>
                    {textOf(item, note) && <p>{textOf(item, note)}</p>}
                  </div>
                  <div className={styles.cartActions}>
                    {link && (
                      <a href={link} target="_blank" rel="noreferrer" aria-label="상품 링크 열기">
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
      ))}
    </div>
  );
}

/**
 * 체크리스트 뷰 (handoff 1e) — tag 필드로 섹션을 나누고, boolean 필드를
 * 체크박스 탭으로 토글한다. 장바구니 스키마는 전용 쇼핑 레이아웃으로 렌더한다.
 */
export function ChecklistView({ collection, items, onToggle, onDelete }: Props) {
  if (collection.name === 'shopping_cart') {
    return <ShoppingCartView collection={collection} items={items} onToggle={onToggle} onDelete={onDelete} />;
  }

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
