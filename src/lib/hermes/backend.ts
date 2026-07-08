/**
 * Server-side proxy helper (AGENTS.md §8). Route Handlers call this to forward
 * a request to the NestJS backend with the API key attached — the key lives in
 * server-only env (`BACKEND_API_KEY`), never in the client bundle.
 */

const BACKEND_URL = process.env.BACKEND_URL ?? 'http://localhost:3000';

function apiKey(): string {
  const key = process.env.BACKEND_API_KEY;
  if (!key) throw new Error('BACKEND_API_KEY 환경변수가 설정되지 않았습니다 (.env.local 확인).');
  return key;
}

/** 요청을 백엔드 `path` 로 그대로 중계한다 (메서드/쿼리/본문 유지). */
export async function proxyBackend(request: Request, path: string): Promise<Response> {
  const search = new URL(request.url).search;
  const hasBody = request.method !== 'GET' && request.method !== 'HEAD';

  const res = await fetch(`${BACKEND_URL}${path}${search}`, {
    method: request.method,
    headers: {
      'x-api-key': apiKey(),
      ...(hasBody ? { 'content-type': 'application/json' } : {}),
    },
    body: hasBody ? await request.text() : undefined,
    cache: 'no-store',
  });

  return new Response(await res.text(), {
    status: res.status,
    headers: { 'content-type': res.headers.get('content-type') ?? 'application/json' },
  });
}

/** SSE 스트림 중계 — 응답 body 를 버퍼링 없이 그대로 통과시킨다. */
export async function proxyBackendStream(request: Request): Promise<Response> {
  const res = await fetch(`${BACKEND_URL}/api/events`, {
    headers: { 'x-api-key': apiKey(), accept: 'text/event-stream' },
    cache: 'no-store',
    // 브라우저가 EventSource 를 닫으면 업스트림 연결도 함께 끊는다.
    signal: request.signal,
  });
  return new Response(res.body, {
    status: res.status,
    headers: {
      'content-type': 'text/event-stream; charset=utf-8',
      'cache-control': 'no-cache, no-transform',
      connection: 'keep-alive',
    },
  });
}
