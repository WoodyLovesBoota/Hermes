'use client';

import Link from 'next/link';
import { Icon } from '@/components/Icon/Icon';
import type { Collection, CollectionItem } from '@/lib/hermes/collections';
import { collectionEmoji } from '../CollectionsProvider';
import { parseChips, parseSteps, stepsRoles } from './roles';
import styles from './StepsView.module.scss';

type Props = {
  collection: Collection;
  items: CollectionItem[];
  onDelete: (item: CollectionItem) => void;
};

/**
 * 스텝 뷰의 목록 화면 — 레시피(절차) 목록을 보여주고, 탭하면
 * `/c/{name}/{id}` 상세(스텝 타임라인, handoff 1i)로 들어간다.
 */
export function StepsView({ collection, items, onDelete }: Props) {
  const roles = stepsRoles(collection);
  const emoji = collectionEmoji(collection.icon);

  return (
    <div className={styles.list}>
      {items.map((item) => {
        const title = String(item.data[roles.title.key] ?? '') || '—';
        const stepCount = roles.steps ? parseSteps(item.data[roles.steps.key]).length : 0;
        const ingCount = roles.ingredients
          ? parseChips(item.data[roles.ingredients.key]).length
          : 0;
        const tag = roles.tag ? String(item.data[roles.tag.key] ?? '').trim() : '';
        const sub = [
          stepCount > 0 && `${stepCount} 스텝`,
          ingCount > 0 && `재료 ${ingCount}개`,
        ]
          .filter(Boolean)
          .join(' · ');
        return (
          <Link key={item.id} href={`/c/${collection.name}/${item.id}`} className={styles.row}>
            <span className={styles.tile}>{emoji}</span>
            <span className={styles.body}>
              <span className={styles.title}>
                {title}
                {tag && <span className={styles.chip}>{tag}</span>}
              </span>
              {sub && <span className={styles.sub}>{sub}</span>}
            </span>
            <button
              type="button"
              className={styles.del}
              aria-label="삭제"
              onClick={(e) => {
                e.preventDefault();
                onDelete(item);
              }}
            >
              <Icon name="close" size={14} />
            </button>
            <span className={styles.go}>
              <Icon name="chevron-right" size={18} />
            </span>
          </Link>
        );
      })}
    </div>
  );
}
