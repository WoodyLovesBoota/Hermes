import { proxyBackend } from '@/lib/hermes/backend';

/**
 * `/api/collections`(및 하위 전체) → 백엔드 `/api/collections/...` 프록시.
 * optional catch-all 하나로 목록/단건/아이템 경로를 모두 중계한다.
 * 검증·에러 포맷은 전부 백엔드가 책임진다 (여기서는 그대로 통과).
 */

export const dynamic = 'force-dynamic';

type Ctx = { params: Promise<{ path?: string[] }> };

async function forward(request: Request, ctx: Ctx): Promise<Response> {
  const { path } = await ctx.params; // Next 16: params 는 Promise
  const suffix = path?.length ? `/${path.map(encodeURIComponent).join('/')}` : '';
  return proxyBackend(request, `/api/collections${suffix}`);
}

export const GET = forward;
export const POST = forward;
export const PATCH = forward;
export const DELETE = forward;
