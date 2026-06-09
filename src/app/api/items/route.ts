import { errorResponse, HermesError, items } from '@/lib/hermes/server';
import type { ItemCreateInput, ItemQuery } from '@/lib/hermes/types';

/** `/items` collection — list + create against Supabase. */

export async function GET(request: Request): Promise<Response> {
  try {
    const sp = new URL(request.url).searchParams;
    const query: ItemQuery = {
      name: sp.get('name') ?? undefined,
      skip: sp.has('skip') ? Number(sp.get('skip')) : undefined,
      take: sp.has('take') ? Number(sp.get('take')) : undefined,
    };
    return Response.json(await items.list(query));
  } catch (err) {
    return errorResponse(err, '/items');
  }
}

export async function POST(request: Request): Promise<Response> {
  try {
    const body = (await request.json()) as ItemCreateInput;
    if (!body?.name?.trim()) throw new HermesError(400, 'name 은 필수입니다.');
    return Response.json(await items.create(body), { status: 201 });
  } catch (err) {
    return errorResponse(err, '/items');
  }
}
