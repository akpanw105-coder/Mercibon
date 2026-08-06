import { createServerClient as createSupabaseServerClient } from '@supabase/ssr';
import type { CookieOptions } from '@supabase/ssr';
import type { SupabaseClient } from '@supabase/supabase-js';
import { cookies } from 'next/headers';
import { env } from '@/lib/env';
import { assertServerOnly } from '@/lib/runtime';
import type { Database } from '@/types/database';

assertServerOnly('lib/supabase/server');

export type ServerSupabaseClient = SupabaseClient<Database>;

/**
 * Creates the Supabase client for SERVER code only.
 *
 * Use this from Server Components, Route Handlers and Server Actions. It binds
 * the current request's cookies so that future auth-session token refreshes
 * are written back to the response automatically.
 *
 * A fresh client must be created per request/render — never reuse a client
 * across requests. This module is guarded against accidental browser imports.
 */
export async function createClient(): Promise<ServerSupabaseClient> {
  const cookieStore = await cookies();

  return createSupabaseServerClient<Database>(
    env.NEXT_PUBLIC_SUPABASE_URL,
    env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet: { name: string; value: string; options: CookieOptions }[]) {
          try {
            cookiesToSet.forEach(({ name, value, options }) => {
              cookieStore.set(name, value, options);
            });
          } catch {
            // Cookie writes are disallowed from Server Components. Swallow the
            // error so renders that merely read the session still succeed.
          }
        },
      },
    },
  );
}
