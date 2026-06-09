import { buildQuery, parseJson, patchJson, postJson } from './http';
import type { CartCreateInput, CartItem, CartQuery, CartUpdateInput, DeleteResult } from './types';

/** Thin client for the Hermes `/cart` endpoints, proxied via `/api/cart`. */

export function listCart(query: CartQuery = {}, signal?: AbortSignal): Promise<CartItem[]> {
  return fetch(`/api/cart${buildQuery(query)}`, { signal }).then((r) => parseJson<CartItem[]>(r));
}

export function createCartItem(input: CartCreateInput): Promise<CartItem> {
  return postJson('/api/cart', input).then((r) => parseJson<CartItem>(r));
}

export function updateCartItem(id: string, input: CartUpdateInput): Promise<CartItem> {
  return patchJson(`/api/cart/${id}`, input).then((r) => parseJson<CartItem>(r));
}

export function deleteCartItem(id: string): Promise<DeleteResult> {
  return fetch(`/api/cart/${id}`, { method: 'DELETE' }).then((r) => parseJson<DeleteResult>(r));
}
