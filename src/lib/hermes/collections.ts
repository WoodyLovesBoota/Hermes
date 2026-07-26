import { buildQuery, parseJson, patchJson } from './http';

/**
 * 제네릭 컬렉션 계약 타입 + 브라우저 클라이언트.
 *
 * 백엔드(NestJS)의 /api/collections 를 same-origin `/api/collections` 프록시
 * (Route Handler, API 키는 서버 전용)를 통해 호출한다. 와이어 포맷은 백엔드
 * 규약을 따라 snake_case (`display_name`, `created_at`, `default_view`).
 *
 * 필드 type 화이트리스트는 백엔드가 강제하므로, 프론트는 어떤 컬렉션이 와도
 * 아래 FieldType 만 렌더하면 된다 (모르는 값은 text 폴백 — FieldValue 참고).
 */

export const FIELD_TYPES = ['text', 'link', 'image', 'tag', 'date', 'number', 'boolean'] as const;
export type FieldType = (typeof FIELD_TYPES)[number];

export const VIEW_TYPES = ['table', 'card', 'bento', 'checklist', 'feed', 'dashboard', 'board', 'steps', 'adaptive'] as const;
export type ViewType = (typeof VIEW_TYPES)[number];

/** 스킬 허브 배지·상세 메타 라인에 쓰는 한국어 뷰 이름. */
export const VIEW_LABELS: Record<ViewType, string> = {
  table: '테이블',
  card: '카드',
  bento: '벤또',
  checklist: '체크리스트',
  feed: '피드',
  dashboard: '대시보드',
  board: '보드',
  steps: '스텝',
  adaptive: '맞춤',
};

/** 백엔드보다 프론트가 오래된 경우 등 모르는 view 값은 table 로 폴백. */
export function asView(value: string | undefined): ViewType {
  return (VIEW_TYPES as readonly string[]).includes(value ?? '') ? (value as ViewType) : 'table';
}

export type CollectionField = {
  key: string;
  /** 백엔드 화이트리스트를 통과한 값. 방어적으로 string 도 허용해 폴백한다. */
  type: FieldType | (string & {});
  label: string;
};

export type CollectionSchema = {
  fields: CollectionField[];
  /** 백엔드 화이트리스트를 통과한 값. 방어적으로 string 도 허용해 asView 로 폴백한다. */
  default_view: ViewType | (string & {});
};

export type Collection = {
  name: string;
  display_name: string;
  /** 이모지 아이콘 문자열 (스킬 규약). 없을 수 있다. */
  icon: string | null;
  schema: CollectionSchema;
  created_at: string;
  updated_at: string;
};

export type CollectionItem = {
  id: string;
  collection: string;
  data: Record<string, unknown>;
  created_at: string;
  updated_at: string;
};

export type ItemsPage = {
  total: number;
  limit: number;
  offset: number;
  items: CollectionItem[];
};

export type ItemsQuery = {
  limit?: number;
  offset?: number;
  /** `created_at` / `updated_at` / 스키마 key */
  sort?: string;
  order?: 'asc' | 'desc';
  /** data 전체 텍스트 검색 */
  q?: string;
};

/** SSE `/api/events` 로 push 되는 변경 이벤트 (백엔드 규약). */
export type ChangeEvent = {
  type:
    | 'collection_created'
    | 'collection_updated'
    | 'collection_deleted'
    | 'items_created'
    | 'item_updated'
    | 'item_deleted';
  collection: string;
  count?: number;
  id?: string;
};

export async function listCollections(signal?: AbortSignal): Promise<Collection[]> {
  return parseJson(await fetch('/api/collections', { signal, cache: 'no-store' }));
}

export async function listItems(
  name: string,
  query: ItemsQuery = {},
  signal?: AbortSignal,
): Promise<ItemsPage> {
  const qs = buildQuery({
    limit: query.limit,
    offset: query.offset,
    sort: query.sort,
    order: query.order,
    q: query.q,
  });
  return parseJson(
    await fetch(`/api/collections/${encodeURIComponent(name)}/items${qs}`, {
      signal,
      cache: 'no-store',
    }),
  );
}

/** 아이템 단건 조회 — 스텝 뷰의 목록 → 상세 화면. */
export async function getItem(
  name: string,
  id: string,
  signal?: AbortSignal,
): Promise<CollectionItem> {
  return parseJson(
    await fetch(
      `/api/collections/${encodeURIComponent(name)}/items/${encodeURIComponent(id)}`,
      { signal, cache: 'no-store' },
    ),
  );
}

/** 아이템 부분 수정 — 체크리스트 뷰의 완료 토글 등. 본문은 바꿀 key 만 담는다. */
export async function updateItem(
  name: string,
  id: string,
  patch: Record<string, unknown>,
): Promise<CollectionItem> {
  return parseJson(
    await patchJson(
      `/api/collections/${encodeURIComponent(name)}/items/${encodeURIComponent(id)}`,
      patch,
    ),
  );
}

export async function deleteItem(
  name: string,
  id: string,
): Promise<{ id: string; deleted: true }> {
  return parseJson(
    await fetch(`/api/collections/${encodeURIComponent(name)}/items/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),
  );
}
