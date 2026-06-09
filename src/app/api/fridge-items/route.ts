import { errorResponse, fridge, HermesError } from '@/lib/hermes/server';
import type { FridgeCreateInput, FridgeQuery } from '@/lib/hermes/types';

/** `/fridge-items` collection — list + create against Supabase (table: fridge_items). */

export async function GET(request: Request): Promise<Response> {
  try {
    const sp = new URL(request.url).searchParams;
    const query: FridgeQuery = {
      name: sp.get('name') ?? undefined,
      category: sp.get('category') ?? undefined,
      skip: sp.has('skip') ? Number(sp.get('skip')) : undefined,
      take: sp.has('take') ? Number(sp.get('take')) : undefined,
    };
    return Response.json(await fridge.list(query));
  } catch (err) {
    return errorResponse(err, '/fridge-items');
  }
}

export async function POST(request: Request): Promise<Response> {
  try {
    const body = (await request.json()) as FridgeCreateInput;
    if (!body?.name?.trim()) throw new HermesError(400, 'name 은 필수입니다.');
    return Response.json(await fridge.create(body), { status: 201 });
  } catch (err) {
    return errorResponse(err, '/fridge-items');
  }
}
