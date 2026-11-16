'use client';

import Link from 'next/link';
import { Icon } from '@/components/Icon/Icon';
import type { Collection, CollectionItem } from '@/lib/hermes/collections';
import { collectionEmoji } from '../CollectionsProvider';
import { formatShort, parseChips, parseSteps, stepsRoles } from './roles';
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
  const featured = items[0];
  const isCommunityResearch = collection.name === 'issue_community_research_skill';

  return (
    <div className={styles.wrap}>
      {featured && (
        <section className={styles.hero}>
          <span className={styles.heroGlyph}>{emoji}</span>
          <div>
            <span className={styles.eyebrow}>{isCommunityResearch ? '리서치 아카이브' : '레시피 보관함'}</span>
            <h2>{isCommunityResearch ? `${items.length}개의 리서치 주제` : `${items.length}개의 조리 플랜`}</h2>
            <p>{isCommunityResearch ? '주제를 선택하면 조사한 사실과 커뮤니티 반응을 볼 수 있다.' : '재료를 훑고, 카드를 열어 순서대로 따라가면 된다이.'}</p>
          </div>
        </section>
      )}

      <div className={styles.list}>
        {items.map((item) => {
          const title = String(item.data[roles.title.key] ?? '') || '—';
          const steps = roles.steps ? parseSteps(item.data[roles.steps.key]) : [];
          const ingredients = roles.ingredients ? parseChips(item.data[roles.ingredients.key]) : [];
          const tag = roles.tag ? String(item.data[roles.tag.key] ?? '').trim() : '';
          const note = roles.note ? String(item.data[roles.note.key] ?? '').trim() : '';
          const summary = isCommunityResearch ? String(item.data.summary ?? '').trim() : '';
          return (
            <Link key={item.id} href={`/c/${collection.name}/${item.id}`} className={styles.row}>
              <div className={styles.tile}>{emoji}</div>
              <div className={styles.body}>
                <div className={styles.topline}>
                  <h3>{title}</h3>
                  {tag && <span className={styles.chip}>{tag}</span>}
                </div>
                <div className={styles.sub}>
                  {isCommunityResearch ? <span>{formatShort({ key: 'created_at', type: 'date', label: '' }, item.created_at)}</span> : steps.length > 0 && <span>{steps.length} 스텝</span>}
                  {!isCommunityResearch && ingredients.length > 0 && <span>재료 {ingredients.length}개</span>}
                </div>
                {isCommunityResearch && summary && <p>{summary}</p>}
                {!isCommunityResearch && ingredients.length > 0 && (
                  <div className={styles.ingredients}>
                    {ingredients.slice(0, 4).map((ingredient) => (
                      <span key={ingredient}>{ingredient}</span>
                    ))}
                    {ingredients.length > 4 && <span>+{ingredients.length - 4}</span>}
                  </div>
                )}
                {!isCommunityResearch && note && <p>{note}</p>}
              </div>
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
    </div>
  );
}
