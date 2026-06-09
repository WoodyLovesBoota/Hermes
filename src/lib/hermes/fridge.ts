import { buildQuery, parseJson, patchJson, postJson } from './http';
import type {
  DeleteResult,
  FridgeCreateInput,
  FridgeItem,
  FridgeQuery,
  FridgeUpdateInput,
} from './types';

/** Thin client for the Hermes `/fridge-items` endpoints, proxied via `/api/fridge-items`. */

export function listFridge(query: FridgeQuery = {}, signal?: AbortSignal): Promise<FridgeItem[]> {
  return fetch(`/api/fridge-items${buildQuery(query)}`, { signal }).then((r) => parseJson<FridgeItem[]>(r));
}

export function createFridgeItem(input: FridgeCreateInput): Promise<FridgeItem> {
  return postJson('/api/fridge-items', input).then((r) => parseJson<FridgeItem>(r));
}

export function updateFridgeItem(id: string, input: FridgeUpdateInput): Promise<FridgeItem> {
  return patchJson(`/api/fridge-items/${id}`, input).then((r) => parseJson<FridgeItem>(r));
}

export function deleteFridgeItem(id: string): Promise<DeleteResult> {
  return fetch(`/api/fridge-items/${id}`, { method: 'DELETE' }).then((r) => parseJson<DeleteResult>(r));
}
