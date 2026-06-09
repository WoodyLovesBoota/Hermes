import { assertUuid, errorResponse, fridge } from '@/lib/hermes/server';
import type { FridgeUpdateInput } from '@/lib/hermes/types';

/** `/fridge-items/:id` — read / update / delete against Supabase (table: fridge_items). */

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_request: Request, ctx: Ctx): Promise<Response> {
  const { id } = await ctx.params;
  try {
    assertUuid(id);
    return Response.json(await fridge.get(id));
  } catch (err) {
    return errorResponse(err, `/fridge-items/${id}`);
  }
}

export async function PATCH(request: Request, ctx: Ctx): Promise<Response> {
  const { id } = await ctx.params;
  try {
    assertUuid(id);
    const body = (await request.json()) as FridgeUpdateInput;
    return Response.json(await fridge.update(id, body));
  } catch (err) {
    return errorResponse(err, `/fridge-items/${id}`);
  }
}

export async function DELETE(_request: Request, ctx: Ctx): Promise<Response> {
  const { id } = await ctx.params;
  try {
    assertUuid(id);
    return Response.json(await fridge.remove(id));
  } catch (err) {
    return errorResponse(err, `/fridge-items/${id}`);
  }
}
