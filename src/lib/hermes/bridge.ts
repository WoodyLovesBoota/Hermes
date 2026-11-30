/**
 * Server-side proxy to the Hermes gateway web bridge (AGENTS.md §8).
 *
 * The bridge (`~/.hermes/hermes-agent/web_bridge.py`) runs inside the Hermes
 * gateway and injects web chat into the same Telegram DM session. Route Handlers
 * call these helpers so the bridge token stays in server-only env
 * (`HERMES_BRIDGE_TOKEN`) and never reaches the client bundle.
 */

const BRIDGE_URL = process.env.HERMES_BRIDGE_URL ?? 'http://127.0.0.1:8650';

function token(): string {
  const value = process.env.HERMES_BRIDGE_TOKEN;
  if (!value) throw new Error('HERMES_BRIDGE_TOKEN 환경변수가 설정되지 않았습니다 (.env.local 확인).');
  return value;
}

function unavailable(): Response {
  return Response.json({ message: '차를로스에 연결할 수 없어요 (게이트웨이 확인)' }, { status: 502 });
}

/** 요청을 브리지 `path` 로 그대로 중계한다 (메서드/쿼리/본문 유지). */
export async function proxyBridge(request: Request, path: string): Promise<Response> {
  const search = new URL(request.url).search;
  const hasBody = request.method !== 'GET' && request.method !== 'HEAD';

  try {
    const res = await fetch(`${BRIDGE_URL}${path}${search}`, {
      method: request.method,
      headers: {
        authorization: `Bearer ${token()}`,
        ...(hasBody ? { 'content-type': 'application/json' } : {}),
      },
      body: hasBody ? await request.text() : undefined,
      cache: 'no-store',
    });
    return new Response(await res.text(), {
      status: res.status,
      headers: { 'content-type': res.headers.get('content-type') ?? 'application/json' },
    });
  } catch {
    return unavailable();
  }
}

/** SSE 스트림 중계 — 응답 body 를 버퍼링 없이 그대로 통과시킨다. */
export async function proxyBridgeStream(request: Request, path: string): Promise<Response> {
  const search = new URL(request.url).search;
  try {
    const res = await fetch(`${BRIDGE_URL}${path}${search}`, {
      headers: { authorization: `Bearer ${token()}`, accept: 'text/event-stream' },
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
  } catch {
    return unavailable();
  }
}
