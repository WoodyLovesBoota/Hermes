import { errorResponse, foodLogs, HermesError } from '@/lib/hermes/server';
import type { FoodLogCreateInput, FoodLogQuery } from '@/lib/hermes/types';

/** `/food-logs` collection — list + create against Supabase (table: food_logs). */

export async function GET(request: Request): Promise<Response> {
  try {
    const sp = new URL(request.url).searchParams;
    const query: FoodLogQuery = {
      food: sp.get('food') ?? undefined,
      loggedDate: sp.get('loggedDate') ?? undefined,
      skip: sp.has('skip') ? Number(sp.get('skip')) : undefined,
      take: sp.has('take') ? Number(sp.get('take')) : undefined,
    };
    return Response.json(await foodLogs.list(query));
  } catch (err) {
    return errorResponse(err, '/food-logs');
  }
}

export async function POST(request: Request): Promise<Response> {
  try {
    const body = (await request.json()) as FoodLogCreateInput;
    if (!body?.food?.trim()) throw new HermesError(400, 'food 는 필수입니다.');
    return Response.json(await foodLogs.create(body), { status: 201 });
  } catch (err) {
    return errorResponse(err, '/food-logs');
  }
}
