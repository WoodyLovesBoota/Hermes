import { NextResponse, type NextRequest } from 'next/server';

/**
 * 접근 제어 (Next 16 proxy).
 *
 * 앱은 127.0.0.1 에만 바인딩되고, 외부(폰)는 `tailscale serve` 로만 들어온다.
 * tailscale serve 는 tailnet 사용자를 `Tailscale-User-Login` 헤더로 넘겨주므로:
 *  1. 헤더가 있으면 허용 계정(`ALLOWED_TAILSCALE_LOGINS`, 콤마 구분)인지 확인한다.
 *     헤더가 없으면 같은 맥의 로컬 요청이다 (루프백 바인딩이라 다른 경로가 없다).
 *  2. 상태를 바꾸는 /api 요청은 Origin 이 이 사이트와 같아야 한다 (다른 사이트가
 *     tailnet 안의 브라우저를 빌려 /api/hermes/chat 을 쏘는 CSRF 차단).
 */

const ALLOWED = (process.env.ALLOWED_TAILSCALE_LOGINS ?? '')
  .split(',')
  .map((s) => s.trim().toLowerCase())
  .filter(Boolean);

const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);

function forbidden(message: string): NextResponse {
  return NextResponse.json({ message }, { status: 403 });
}

export function proxy(request: NextRequest): NextResponse {
  const login = request.headers.get('tailscale-user-login')?.toLowerCase();
  if (login && !ALLOWED.includes(login)) {
    return forbidden('이 계정은 접근할 수 없어요.');
  }

  if (request.nextUrl.pathname.startsWith('/api/') && !SAFE_METHODS.has(request.method)) {
    const origin = request.headers.get('origin');
    const host = request.headers.get('x-forwarded-host') ?? request.headers.get('host');
    if (origin && host && new URL(origin).host !== host) {
      return forbidden('다른 사이트에서 보낸 요청은 받지 않아요.');
    }
  }

  return NextResponse.next();
}

export const config = {
  // 정적 자산은 건너뛴다.
  matcher: ['/((?!_next/static|_next/image|favicon.ico|icon|apple-icon).*)'],
};
