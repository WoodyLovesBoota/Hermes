import { errorResponse, HermesError, places } from '@/lib/hermes/server';
import type { PlaceCreateInput, PlaceQuery } from '@/lib/hermes/types';

/** `/places` collection — list + create against Supabase. */

export async function GET(request: Request): Promise<Response> {
  try {
    const sp = new URL(request.url).searchParams;
    const query: PlaceQuery = {
      name: sp.get('name') ?? undefined,
      category: sp.get('category') ?? undefined,
      skip: sp.has('skip') ? Number(sp.get('skip')) : undefined,
      take: sp.has('take') ? Number(sp.get('take')) : undefined,
    };
    return Response.json(await places.list(query));
  } catch (err) {
    return errorResponse(err, '/places');
  }
}

export async function POST(request: Request): Promise<Response> {
  try {
    const body = (await request.json()) as PlaceCreateInput;
    if (!body?.name?.trim()) throw new HermesError(400, 'name 은 필수입니다.');
    if (!body?.category?.trim()) throw new HermesError(400, 'category 는 필수입니다.');
    return Response.json(await places.create(body), { status: 201 });
  } catch (err) {
    return errorResponse(err, '/places');
  }
}
