import { assertUuid, errorResponse, foodLogs } from '@/lib/hermes/server';
import type { FoodLogUpdateInput } from '@/lib/hermes/types';

/** `/food-logs/:id` — read / update / delete against Supabase (table: food_logs). */

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_request: Request, ctx: Ctx): Promise<Response> {
  const { id } = await ctx.params;
  try {
    assertUuid(id);
    return Response.json(await foodLogs.get(id));
  } catch (err) {
    return errorResponse(err, `/food-logs/${id}`);
  }
}

export async function PATCH(request: Request, ctx: Ctx): Promise<Response> {
  const { id } = await ctx.params;
  try {
    assertUuid(id);
    const body = (await request.json()) as FoodLogUpdateInput;
    return Response.json(await foodLogs.update(id, body));
  } catch (err) {
    return errorResponse(err, `/food-logs/${id}`);
  }
}

export async function DELETE(_request: Request, ctx: Ctx): Promise<Response> {
  const { id } = await ctx.params;
  try {
    assertUuid(id);
    return Response.json(await foodLogs.remove(id));
  } catch (err) {
    return errorResponse(err, `/food-logs/${id}`);
  }
}
