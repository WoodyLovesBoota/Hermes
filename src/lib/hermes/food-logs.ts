import { buildQuery, parseJson, patchJson, postJson } from './http';
import type {
  DeleteResult,
  FoodLog,
  FoodLogCreateInput,
  FoodLogQuery,
  FoodLogUpdateInput,
} from './types';

/** Thin client for the Hermes `/food-logs` endpoints, proxied via `/api/food-logs`. */

export function listFoodLogs(query: FoodLogQuery = {}, signal?: AbortSignal): Promise<FoodLog[]> {
  return fetch(`/api/food-logs${buildQuery(query)}`, { signal }).then((r) => parseJson<FoodLog[]>(r));
}

export function createFoodLog(input: FoodLogCreateInput): Promise<FoodLog> {
  return postJson('/api/food-logs', input).then((r) => parseJson<FoodLog>(r));
}

export function updateFoodLog(id: string, input: FoodLogUpdateInput): Promise<FoodLog> {
  return patchJson(`/api/food-logs/${id}`, input).then((r) => parseJson<FoodLog>(r));
}

export function deleteFoodLog(id: string): Promise<DeleteResult> {
  return fetch(`/api/food-logs/${id}`, { method: 'DELETE' }).then((r) => parseJson<DeleteResult>(r));
}
