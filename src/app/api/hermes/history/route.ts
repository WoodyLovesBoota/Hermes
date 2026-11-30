import { proxyBridge } from '@/lib/hermes/bridge';

/** `GET /api/hermes/history?limit=` → 브리지 `/web/history` (텔레그램 DM 공유 대화 기록). */

export const dynamic = 'force-dynamic';

export async function GET(request: Request): Promise<Response> {
  return proxyBridge(request, '/web/history');
}
