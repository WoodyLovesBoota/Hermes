import { CollectionScreen } from '@/features/collections/CollectionScreen';

/**
 * 동적 컬렉션 탭 — `/c/<컬렉션 name>`.
 * 어떤 컬렉션이 생겨도 이 라우트 하나가 schema 기반으로 렌더한다.
 */
export default async function CollectionPage({ params }: { params: Promise<{ name: string }> }) {
  const { name } = await params; // Next 16: params 는 Promise
  return <CollectionScreen name={name} />;
}
