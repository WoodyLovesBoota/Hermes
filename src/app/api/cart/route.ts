import { cart, errorResponse, HermesError } from '@/lib/hermes/server';
import type { CartCreateInput, CartQuery } from '@/lib/hermes/types';

/** `/cart` collection — list + create against Supabase. */

export async function GET(request: Request): Promise<Response> {
  try {
    const sp = new URL(request.url).searchParams;
    const query: CartQuery = {
      name: sp.get('name') ?? undefined,
      checked: sp.has('checked') ? sp.get('checked') === 'true' : undefined,
      skip: sp.has('skip') ? Number(sp.get('skip')) : undefined,
      take: sp.has('take') ? Number(sp.get('take')) : undefined,
    };
    return Response.json(await cart.list(query));
  } catch (err) {
    return errorResponse(err, '/cart');
  }
}

export async function POST(request: Request): Promise<Response> {
  try {
    const body = (await request.json()) as CartCreateInput;
    if (!body?.name?.trim()) throw new HermesError(400, 'name 은 필수입니다.');
    return Response.json(await cart.create(body), { status: 201 });
  } catch (err) {
    return errorResponse(err, '/cart');
  }
}
