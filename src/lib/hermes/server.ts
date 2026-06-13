import { cacheLife, cacheTag, revalidateTag } from 'next/cache';
import { getSupabase, OWNER_ID } from './supabase';
import type {
  BriefingRecord,
  CartCreateInput,
  CartItem,
  CartQuery,
  CartUpdateInput,
  DeleteResult,
  FoodLog,
  FoodLogCreateInput,
  FoodLogQuery,
  FoodLogUpdateInput,
  FridgeCreateInput,
  FridgeItem,
  FridgeQuery,
  FridgeUpdateInput,
  Item,
  ItemCreateInput,
  ItemQuery,
  ItemUpdateInput,
  Place,
  PlaceCreateInput,
  PlaceQuery,
  PlaceUpdateInput,
} from './types';

/**
 * Server-side data layer (AGENTS.md §8). The `/api/*` Route Handlers call these
 * — everything here runs server-side against the shared Supabase Postgres with
 * the service_role client.
 *
 * Notes on the shared (Prisma-owned) schema:
 *  - Columns are camelCase (`ownerId` / `createdAt` / `updatedAt`) — queried as-is.
 *  - Records are scoped to a single owner (OWNER_ID), matching the backend.
 *  - `updatedAt` is Prisma `@updatedAt` (application-level, no DB trigger), so we
 *    set it manually on every write; `createdAt` is stamped on insert.
 */

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Carries an HTTP status so Route Handlers can map failures to the spec's error shape. */
export class HermesError extends Error {
  constructor(
    public readonly statusCode: number,
    message: string,
  ) {
    super(message);
    this.name = 'HermesError';
  }
}

const ERROR_NAME: Record<number, string> = {
  400: 'BadRequestException',
  404: 'NotFoundException',
  500: 'InternalServerError',
};

/** Build the spec's `{ statusCode, error, message, path, timestamp }` error response. */
export function errorResponse(err: unknown, path: string): Response {
  const statusCode = err instanceof HermesError ? err.statusCode : 500;
  const message = err instanceof Error ? err.message : '서버 내부 오류가 발생했습니다.';
  return Response.json(
    { statusCode, error: ERROR_NAME[statusCode] ?? 'Error', message, path, timestamp: new Date().toISOString() },
    { status: statusCode },
  );
}

export function assertUuid(id: string): void {
  if (!UUID_RE.test(id)) throw new HermesError(400, `잘못된 id 형식입니다: ${id}`);
}

function nowIso(): string {
  return new Date().toISOString();
}

function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

// ---------------------------------------------------------------------------
// Generic owner-scoped CRUD over a single Supabase table.
// ---------------------------------------------------------------------------

type Pagination = { skip?: number; take?: number };

type FilterDef<TQuery> = {
  readonly column: string;
  readonly match: 'ilike' | 'eq';
  readonly from: keyof TQuery & string;
};

type CrudConfig<TRow, TCreate, TUpdate extends object, TQuery extends Pagination> = {
  table: string;
  /** Human label for the 404 message, e.g. "장바구니 항목". */
  label: string;
  /** List filters mapped from query fields (pagination is always applied). */
  filters: ReadonlyArray<FilterDef<TQuery>>;
  /** Build the insert row from create input; the helper adds ownerId + timestamps. */
  toInsert: (input: TCreate) => Record<string, unknown>;
  /** Columns copied verbatim from the update input when present. */
  updatable: ReadonlyArray<keyof TUpdate & string>;
  /** Optional extra transform on the update patch (e.g. places `query` backfill). */
  finalizeUpdate?: (patch: Record<string, unknown>, input: TUpdate, existing: TRow) => void;
};

type Crud<TRow, TCreate, TUpdate, TQuery> = {
  list: (query: TQuery) => Promise<TRow[]>;
  get: (id: string) => Promise<TRow>;
  create: (input: TCreate) => Promise<TRow>;
  update: (id: string, input: TUpdate) => Promise<TRow>;
  remove: (id: string) => Promise<DeleteResult>;
};

// ---------------------------------------------------------------------------
// Read caching (AGENTS.md §7). Reads flow through the Next 16 `'use cache'` data
// cache, so repeated identical queries don't re-hit Supabase. Each entry is
// tagged with its table name and busted via `revalidateTag(table)` on every
// write below — so mutations through this layer stay read-your-writes consistent
// while redundant reads (re-renders, screen switches) are served from cache.
// ---------------------------------------------------------------------------

/** A list filter with its value already resolved from the query. */
type AppliedFilter = {
  readonly column: string;
  readonly match: 'ilike' | 'eq';
  readonly value: string | number | boolean;
};

/**
 * Cached single-row read by id. Returns `null` (a cacheable "not found") when
 * absent; throws on a real Supabase error so transient failures are NOT cached.
 * The 404 is raised by the caller, outside the cache boundary.
 */
async function cachedGet(table: string, id: string): Promise<unknown> {
  'use cache';
  cacheLife('hours');
  cacheTag(table);
  const { data, error } = await getSupabase()
    .from(table)
    .select('*')
    .eq('id', id)
    .eq('ownerId', OWNER_ID)
    .maybeSingle();
  if (error) throw new Error(error.message);
  return data ?? null;
}

/** Cached owner-scoped list. Cache key = (table, applied filters, skip, take). */
async function cachedList(
  table: string,
  filters: readonly AppliedFilter[],
  skip: number,
  take: number,
): Promise<unknown[]> {
  'use cache';
  cacheLife('hours');
  cacheTag(table);
  let q = getSupabase().from(table).select('*').eq('ownerId', OWNER_ID);
  for (const f of filters) {
    q = f.match === 'ilike' ? q.ilike(f.column, `%${String(f.value)}%`) : q.eq(f.column, f.value as never);
  }
  const { data, error } = await q.order('createdAt', { ascending: false }).range(skip, skip + take - 1);
  if (error) throw new Error(error.message);
  return data ?? [];
}

function makeCrud<TRow, TCreate, TUpdate extends object, TQuery extends Pagination>(
  config: CrudConfig<TRow, TCreate, TUpdate, TQuery>,
): Crud<TRow, TCreate, TUpdate, TQuery> {
  const { table, label } = config;

  async function get(id: string): Promise<TRow> {
    const data = await cachedGet(table, id);
    if (!data) throw new HermesError(404, `${label} ${id} 를 찾을 수 없습니다.`);
    return data as TRow;
  }

  return {
    get,

    async list(query) {
      const filters: AppliedFilter[] = [];
      for (const f of config.filters) {
        const val = query[f.from];
        if (val === undefined || val === '') continue;
        filters.push({ column: f.column, match: f.match, value: val as string | number | boolean });
      }
      const skip = query.skip ?? 0;
      const take = query.take ?? 50;
      return (await cachedList(table, filters, skip, take)) as TRow[];
    },

    async create(input) {
      const ts = nowIso();
      const row = { ...config.toInsert(input), ownerId: OWNER_ID, createdAt: ts, updatedAt: ts };
      const { data, error } = await getSupabase().from(table).insert(row).select().single();
      if (error) throw new HermesError(500, error.message);
      revalidateTag(table, 'max'); // bust all cached lists/reads for this table
      return data as TRow;
    },

    async update(id, input) {
      const existing = await get(id); // 404 if missing / other owner
      const patch: Record<string, unknown> = { updatedAt: nowIso() };
      for (const key of config.updatable) {
        const value = (input as Record<string, unknown>)[key];
        if (value !== undefined) patch[key] = value;
      }
      config.finalizeUpdate?.(patch, input, existing);
      const { data, error } = await getSupabase()
        .from(table)
        .update(patch)
        .eq('id', id)
        .eq('ownerId', OWNER_ID)
        .select()
        .single();
      if (error) throw new HermesError(500, error.message);
      revalidateTag(table, 'max'); // bust all cached lists/reads for this table
      return data as TRow;
    },

    async remove(id) {
      await get(id);
      const { error } = await getSupabase().from(table).delete().eq('id', id).eq('ownerId', OWNER_ID);
      if (error) throw new HermesError(500, error.message);
      revalidateTag(table, 'max'); // bust all cached lists/reads for this table
      return { id, deleted: true };
    },
  };
}

// ---------------------------------------------------------------------------
// Domains. Add a new table here — no Route Handler boilerplate beyond wiring.
// ---------------------------------------------------------------------------

/** /cart → cart_items */
export const cart = makeCrud<CartItem, CartCreateInput, CartUpdateInput, CartQuery>({
  table: 'cart_items',
  label: '장바구니 항목',
  filters: [
    { column: 'name', match: 'ilike', from: 'name' },
    { column: 'checked', match: 'eq', from: 'checked' },
  ],
  toInsert: (i) => ({ name: i.name, note: i.note, quantity: i.quantity ?? 1, price: i.price, checked: i.checked ?? false }),
  updatable: ['name', 'note', 'quantity', 'price', 'checked'],
});

/** /places → places */
export const places = makeCrud<Place, PlaceCreateInput, PlaceUpdateInput, PlaceQuery>({
  table: 'places',
  label: '장소',
  filters: [
    { column: 'name', match: 'ilike', from: 'name' },
    { column: 'category', match: 'eq', from: 'category' },
  ],
  toInsert: (i) => ({
    name: i.name,
    category: i.category,
    query: i.query?.trim() ? i.query.trim() : i.name, // 백엔드와 동일: 비면 name 으로 채움
    note: i.note,
  }),
  updatable: ['name', 'category', 'note'],
  finalizeUpdate: (patch, input, existing) => {
    if (input.query !== undefined) {
      patch.query = input.query.trim() ? input.query.trim() : (input.name ?? existing.name);
    }
  },
});

/** /items → items (reference template) */
export const items = makeCrud<Item, ItemCreateInput, ItemUpdateInput, ItemQuery>({
  table: 'items',
  label: '항목',
  filters: [{ column: 'name', match: 'ilike', from: 'name' }],
  toInsert: (i) => ({ name: i.name, note: i.note, quantity: i.quantity ?? 1 }),
  updatable: ['name', 'note', 'quantity'],
});

/** /fridge-items → fridge_items */
export const fridge = makeCrud<FridgeItem, FridgeCreateInput, FridgeUpdateInput, FridgeQuery>({
  table: 'fridge_items',
  label: '냉장고 항목',
  filters: [
    { column: 'name', match: 'ilike', from: 'name' },
    { column: 'category', match: 'eq', from: 'category' },
  ],
  toInsert: (i) => ({ name: i.name, quantity: i.quantity, category: i.category, expiresAt: i.expiresAt, note: i.note }),
  updatable: ['name', 'quantity', 'category', 'expiresAt', 'note'],
});

/** /food-logs → food_logs */
export const foodLogs = makeCrud<FoodLog, FoodLogCreateInput, FoodLogUpdateInput, FoodLogQuery>({
  table: 'food_logs',
  label: '식단 기록',
  filters: [
    { column: 'food', match: 'ilike', from: 'food' },
    { column: 'loggedDate', match: 'eq', from: 'loggedDate' },
  ],
  toInsert: (i) => ({
    food: i.food,
    carbs: i.carbs,
    protein: i.protein,
    fat: i.fat,
    kcal: i.kcal,
    loggedDate: i.loggedDate ?? todayIso(), // 생략 시 오늘(UTC)
  }),
  updatable: ['food', 'carbs', 'protein', 'fat', 'kcal', 'loggedDate'],
});

// ---------------------------------------------------------------------------
// Briefing (/briefing) — 모닝 브리핑. 6개 섹션(weather/rain/schedule/protein/
// fx/news)을 통째로 담은 briefings 테이블에서 owner 의 최신 1건을 반환한다.
// 표준 CRUD 가 아니라 "최신 한 건 읽기"라 makeCrud 대신 별도 함수로 둔다.
// NOTE: 이 테이블은 이 앱이 아니라 외부 집계 잡이 갱신하므로, 다른 도메인과 달리
// read 캐시('use cache')를 두지 않는다 — 외부 쓰기를 revalidateTag 로 무효화할 수
// 없어, 캐시하면 새로 만들어진 브리핑이 늦게 반영된다.
// ---------------------------------------------------------------------------

/** /briefing → briefings (owner 최신 1건). 없으면 404. */
export const briefing = {
  async latest(): Promise<BriefingRecord> {
    const { data, error } = await getSupabase()
      .from('briefings')
      .select('*')
      .eq('ownerId', OWNER_ID)
      .order('createdAt', { ascending: false })
      .limit(1)
      .maybeSingle();
    if (error) throw new HermesError(500, error.message);
    if (!data) throw new HermesError(404, '브리핑을 찾을 수 없습니다.');
    return data as BriefingRecord;
  },
};
