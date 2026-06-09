import { assertUuid, errorResponse, places } from '@/lib/hermes/server';
import type { PlaceUpdateInput } from '@/lib/hermes/types';

/** `/places/:id` — read / update / delete against Supabase. */

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_request: Request, ctx: Ctx): Promise<Response> {
  const { id } = await ctx.params;
  try {
    assertUuid(id);
    return Response.json(await places.get(id));
  } catch (err) {
    return errorResponse(err, `/places/${id}`);
  }
}

export async function PATCH(request: Request, ctx: Ctx): Promise<Response> {
  const { id } = await ctx.params;
  try {
    assertUuid(id);
    const body = (await request.json()) as PlaceUpdateInput;
    return Response.json(await places.update(id, body));
  } catch (err) {
    return errorResponse(err, `/places/${id}`);
  }
}

export async function DELETE(_request: Request, ctx: Ctx): Promise<Response> {
  const { id } = await ctx.params;
  try {
    assertUuid(id);
    return Response.json(await places.remove(id));
  } catch (err) {
    return errorResponse(err, `/places/${id}`);
  }
}
