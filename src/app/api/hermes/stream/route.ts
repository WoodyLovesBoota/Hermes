import { proxyBridgeStream } from '@/lib/hermes/bridge';

/**
 * `GET /api/hermes/stream?after=` → 브리지 `/web/events` SSE 중계.
 * 브라우저 EventSource 는 커스텀 헤더를 못 보내므로 이 핸들러가 토큰을 붙인다.
 */

export const dynamic = 'force-dynamic';

export async function GET(request: Request): Promise<Response> {
  return proxyBridgeStream(request, '/web/events');
}
