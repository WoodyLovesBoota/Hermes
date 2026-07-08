import { proxyBackendStream } from '@/lib/hermes/backend';

/**
 * `/api/events` → 백엔드 SSE 스트림 중계.
 * 브라우저 EventSource 는 커스텀 헤더를 못 보내므로, 이 핸들러가 서버 전용
 * API 키를 붙여 대신 구독하고 스트림을 그대로 흘려보낸다.
 */

export const dynamic = 'force-dynamic';

export async function GET(request: Request): Promise<Response> {
  return proxyBackendStream(request);
}
