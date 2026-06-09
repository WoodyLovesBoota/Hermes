import { createClient, type SupabaseClient } from '@supabase/supabase-js';

/**
 * Server-only Supabase client (AGENTS.md §8). Uses the `service_role` key, which
 * bypasses RLS, so it must never reach the client bundle — import this only from
 * Route Handlers / server code. Created lazily so a missing env var surfaces a
 * clear error at request time rather than crashing the build.
 */
let client: SupabaseClient | null = null;

export function getSupabase(): SupabaseClient {
  if (client) return client;
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) {
    throw new Error('SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY 가 설정되지 않았습니다 (.env.local 확인).');
  }
  client = createClient(url, key, { auth: { persistSession: false } });
  return client;
}

/** Single-user model: matches the backend's OWNER_ID for create + filter. */
export const OWNER_ID = process.env.OWNER_ID ?? 'haema';
