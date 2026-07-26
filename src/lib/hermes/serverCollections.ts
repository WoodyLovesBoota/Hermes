import type { Collection, CollectionItem, ItemsPage, ItemsQuery } from './collections';
import { buildQuery } from './http';

const BACKEND_URL = process.env.BACKEND_URL ?? 'http://localhost:3000';

function apiKey(): string {
  const key = process.env.BACKEND_API_KEY;
  if (!key) throw new Error('BACKEND_API_KEY 환경변수가 설정되지 않았습니다 (.env.local 확인).');
  return key;
}

async function backendJson<T>(path: string): Promise<T> {
  const res = await fetch(`${BACKEND_URL}${path}`, {
    headers: { 'x-api-key': apiKey() },
    cache: 'no-store',
  });
  if (!res.ok) {
    const body = (await res.json().catch(() => null)) as { message?: string } | null;
    throw new Error(body?.message ?? `요청에 실패했어요 (${res.status})`);
  }
  return res.json() as Promise<T>;
}

export async function getServerCollection(name: string): Promise<Collection | null> {
  const collections = await backendJson<Collection[]>('/api/collections');
  return collections.find((collection) => collection.name === name) ?? null;
}

export async function listServerItems(name: string, query: ItemsQuery = {}): Promise<ItemsPage> {
  const qs = buildQuery({
    limit: query.limit,
    offset: query.offset,
    sort: query.sort,
    order: query.order,
    q: query.q,
  });
  return backendJson<ItemsPage>(`/api/collections/${encodeURIComponent(name)}/items${qs}`);
}

export async function getServerItem(name: string, id: string): Promise<CollectionItem> {
  return backendJson<CollectionItem>(`/api/collections/${encodeURIComponent(name)}/items/${encodeURIComponent(id)}`);
}
