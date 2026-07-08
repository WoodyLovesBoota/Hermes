'use client';

import { SkillTile } from '@/components/SkillTile/SkillTile';
import {
  collectionAccent,
  collectionEmoji,
  useCollections,
} from '@/features/collections/CollectionsProvider';

/**
 * 홈 바로가기 — 동적 컬렉션 탭 중 앞의 4개.
 * 컬렉션이 없거나 로딩 전이면 아무것도 그리지 않는다 (홈은 조용히 유지).
 */
export function HomeShortcuts() {
  const { collections } = useCollections();
  if (!collections || collections.length === 0) return null;

  return (
    <>
      {collections.slice(0, 4).map((c, i) => (
        <SkillTile
          key={c.name}
          color={collectionAccent(i)}
          emoji={collectionEmoji(c.icon)}
          name={c.display_name}
          sub={`${c.schema.fields.length}개 필드`}
          href={`/c/${c.name}`}
        />
      ))}
    </>
  );
}
