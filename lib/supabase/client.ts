import { createBrowserClient } from '@supabase/ssr';
import type { SupabaseClient } from '@supabase/supabase-js';
import { env } from '@/lib/env';
import type { Database } from '@/types/database';

export type BrowserSupabaseClient = SupabaseClient<Database>;

/**
 * Creates the Supabase client for BROWSER code only.
 *
 * Safe to call from Client Components, event handlers and hooks. Uses the
 * anon/publishable key which is deliberately public. Never pass the service
 * role key here.
 *
 * This module must never be imported by Server Components — use
 * `@/lib/supabase/server` there instead.
 */
export function createClient(): BrowserSupabaseClient {
  return createBrowserClient<Database>(env.NEXT_PUBLIC_SUPABASE_URL, env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
}
