import type { HermesRequest, HermesResponse } from './types';

/**
 * Thin client for the Hermes backend. Every Hermes call goes through this layer
 * (AGENTS.md §8) so components never scatter `fetch` calls or backend logic.
 *
 * Secret-bearing calls must be proxied through a Route Handler
 * (`app/api/hermes/route.ts`) so `HERMES_API_KEY` is never exposed to the client.
 * The route is not wired yet — this is the isolated seam to implement against
 * once the Hermes endpoint/auth contract is finalized.
 */
export async function sendToHermes(body: HermesRequest): Promise<HermesResponse> {
  const res = await fetch('/api/hermes', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`Hermes error: ${res.status}`);
  return res.json();
}
