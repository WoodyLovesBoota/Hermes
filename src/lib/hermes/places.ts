import { buildQuery, parseJson, patchJson, postJson } from './http';
import type { DeleteResult, Place, PlaceCreateInput, PlaceQuery, PlaceUpdateInput } from './types';

/** Thin client for the Hermes `/places` endpoints, proxied via `/api/places`. */

export function listPlaces(query: PlaceQuery = {}, signal?: AbortSignal): Promise<Place[]> {
  return fetch(`/api/places${buildQuery(query)}`, { signal }).then((r) => parseJson<Place[]>(r));
}

export function createPlace(input: PlaceCreateInput): Promise<Place> {
  return postJson('/api/places', input).then((r) => parseJson<Place>(r));
}

export function updatePlace(id: string, input: PlaceUpdateInput): Promise<Place> {
  return patchJson(`/api/places/${id}`, input).then((r) => parseJson<Place>(r));
}

export function deletePlace(id: string): Promise<DeleteResult> {
  return fetch(`/api/places/${id}`, { method: 'DELETE' }).then((r) => parseJson<DeleteResult>(r));
}
