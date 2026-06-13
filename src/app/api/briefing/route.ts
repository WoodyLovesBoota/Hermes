import { briefing, errorResponse } from '@/lib/hermes/server';

/** `/briefing` — owner 의 최신 모닝 브리핑 1건 (table: briefings). */

export async function GET(): Promise<Response> {
  try {
    return Response.json(await briefing.latest());
  } catch (err) {
    return errorResponse(err, '/briefing');
  }
}
