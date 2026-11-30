import { proxyBridge } from '@/lib/hermes/bridge';

/**
 * `POST /api/hermes/chat` → 브리지 `/web/chat`.
 * 메시지를 텔레그램 DM 세션에 주입하고 202 로 바로 돌아온다 — 답변은 stream 으로 받는다.
 */

export const dynamic = 'force-dynamic';

export async function POST(request: Request): Promise<Response> {
  return proxyBridge(request, '/web/chat');
}
