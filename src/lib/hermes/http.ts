/**
 * Browser-side fetch helpers shared by the Hermes client modules (cart, places).
 * These hit our own `/api/*` proxy routes — never the Hermes backend directly
 * (the API key lives server-side, see `server.ts` + AGENTS.md §8).
 */

/** Build a `?a=1&b=2` string, dropping `undefined`/empty values. */
export function buildQuery(params: Record<string, string | number | boolean | undefined>): string {
  const sp = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== '') sp.set(key, String(value));
  }
  const s = sp.toString();
  return s ? `?${s}` : '';
}

type HermesErrorBody = { message?: string };

/** Resolve a fetch Response to JSON, surfacing the backend error message on failure. */
export async function parseJson<T>(res: Response): Promise<T> {
  if (!res.ok) {
    const body = (await res.json().catch(() => null)) as HermesErrorBody | null;
    throw new Error(body?.message ?? `요청에 실패했어요 (${res.status})`);
  }
  return res.json() as Promise<T>;
}

const JSON_HEADERS = { 'Content-Type': 'application/json' };

export function postJson(url: string, body: unknown): Promise<Response> {
  return fetch(url, { method: 'POST', headers: JSON_HEADERS, body: JSON.stringify(body) });
}

export function patchJson(url: string, body: unknown): Promise<Response> {
  return fetch(url, { method: 'PATCH', headers: JSON_HEADERS, body: JSON.stringify(body) });
}
