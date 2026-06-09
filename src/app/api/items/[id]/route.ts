import { assertUuid, errorResponse, items } from '@/lib/hermes/server';
import type { ItemUpdateInput } from '@/lib/hermes/types';

/** `/items/:id` — read / update / delete against Supabase. */

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_request: Request, ctx: Ctx): Promise<Response> {
  const { id } = await ctx.params;
  try {
    assertUuid(id);
    return Response.json(await items.get(id));
  } catch (err) {
    return errorResponse(err, `/items/${id}`);
  }
}

export async function PATCH(request: Request, ctx: Ctx): Promise<Response> {
  const { id } = await ctx.params;
  try {
    assertUuid(id);
    const body = (await request.json()) as ItemUpdateInput;
    return Response.json(await items.update(id, body));
  } catch (err) {
    return errorResponse(err, `/items/${id}`);
  }
}

export async function DELETE(_request: Request, ctx: Ctx): Promise<Response> {
  const { id } = await ctx.params;
  try {
    assertUuid(id);
    return Response.json(await items.remove(id));
  } catch (err) {
    return errorResponse(err, `/items/${id}`);
  }
}
