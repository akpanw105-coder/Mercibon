import { createClient as createSupabaseAdminClient } from '@supabase/supabase-js';
import type { SupabaseClient } from '@supabase/supabase-js';
import { env } from '@/lib/env';
import { EnvironmentError } from '@/lib/errors/app-error';
import { assertServerOnly } from '@/lib/runtime';
import type { Database } from '@/types/database';

assertServerOnly('lib/supabase/admin');

export type AdminSupabaseClient = SupabaseClient<Database>;

/**
 * Resolves the service role key. This is a privileged credential that
 * bypasses Row Level Security — it must only ever exist on the server.
 *
 * It is read from `process.env` (NOT inlined into client bundles) and is
 * validated on every call so a missing variable produces a descriptive error.
 */
function getServiceRoleKey(): string {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (typeof key !== 'string' || key.trim().length === 0) {
    throw new EnvironmentError(
      'Missing required server-only environment variable "SUPABASE_SERVICE_ROLE_KEY". ' +
        'Add it to your .env.local file. This key is privileged and must never be ' +
        'exposed to the client bundle.',
      { code: 'ENV_MISSING' },
    );
  }
  return key;
}

/**
 * Creates the SUPABASE ADMIN CLIENT using the service role key.
 *
 * Server-only. Bypasses Row Level Security and must NEVER be imported from or
 * shipped to the browser. A guard throws immediately if this module is ever
 * executed in a browser context.
 */
export function createClient(): AdminSupabaseClient {
  return createSupabaseAdminClient<Database>(env.NEXT_PUBLIC_SUPABASE_URL, getServiceRoleKey(), {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}
