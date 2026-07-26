import { StepsDetailScreen } from '@/features/collections/StepsDetailScreen';
import { getServerCollection, getServerItem } from '@/lib/hermes/serverCollections';

/**
 * 동적 컬렉션 아이템 상세 — `/c/<컬렉션 name>/<아이템 id>`.
 * 스텝 뷰(레시피·절차)의 목록 → 상세 네비게이션이 이 라우트로 들어온다.
 */
export default async function CollectionItemPage({
  params,
}: {
  params: Promise<{ name: string; id: string }>;
}) {
  const { name, id } = await params; // Next 16: params 는 Promise
  const [collection, item] = await Promise.all([getServerCollection(name), getServerItem(name, id)]);
  return <StepsDetailScreen name={name} id={id} initialCollection={collection ?? undefined} initialItem={item} />;
}
