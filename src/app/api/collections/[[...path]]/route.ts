import { proxyBackend } from '@/lib/hermes/backend';

/**
 * `/api/collections`(및 하위 전체) → 백엔드 `/api/collections/...` 프록시.
 * optional catch-all 하나로 목록/단건/아이템 경로를 모두 중계한다.
 * 검증·에러 포맷은 전부 백엔드가 책임진다 (여기서는 그대로 통과).
 */

export const dynamic = 'force-dynamic';

type Ctx = { params: Promise<{ path?: string[] }> };

/** 컬렉션 name·`items`·아이템 id 만 통과시킨다 — `..` 같은 세그먼트로 다른 백엔드 경로에 닿지 않게. */
const SEGMENT_RE = /^[A-Za-z0-9_-]{1,64}$/;

async function forward(request: Request, ctx: Ctx): Promise<Response> {
  const { path } = await ctx.params; // Next 16: params 는 Promise
  if (path?.some((segment) => !SEGMENT_RE.test(segment))) {
    return Response.json({ message: '잘못된 경로예요.' }, { status: 400 });
  }
  const suffix = path?.length ? `/${path.map(encodeURIComponent).join('/')}` : '';
  return proxyBackend(request, `/api/collections${suffix}`);
}

export const GET = forward;
export const POST = forward;
export const PATCH = forward;
export const DELETE = forward;
