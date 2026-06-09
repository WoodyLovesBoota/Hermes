import { assertUuid, cart, errorResponse } from '@/lib/hermes/server';
import type { CartUpdateInput } from '@/lib/hermes/types';

/** `/cart/:id` — read / update / delete against Supabase. */

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_request: Request, ctx: Ctx): Promise<Response> {
  const { id } = await ctx.params;
  try {
    assertUuid(id);
    return Response.json(await cart.get(id));
  } catch (err) {
    return errorResponse(err, `/cart/${id}`);
  }
}

export async function PATCH(request: Request, ctx: Ctx): Promise<Response> {
  const { id } = await ctx.params;
  try {
    assertUuid(id);
    const body = (await request.json()) as CartUpdateInput;
    return Response.json(await cart.update(id, body));
  } catch (err) {
    return errorResponse(err, `/cart/${id}`);
  }
}

export async function DELETE(_request: Request, ctx: Ctx): Promise<Response> {
  const { id } = await ctx.params;
  try {
    assertUuid(id);
    return Response.json(await cart.remove(id));
  } catch (err) {
    return errorResponse(err, `/cart/${id}`);
  }
}
