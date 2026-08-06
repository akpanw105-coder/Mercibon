import { createClient } from '@/lib/supabase/server';
import { UnauthorizedError } from '@/lib/errors/app-error';
import { assertServerOnly } from '@/lib/runtime';
import type { Session, User } from '@supabase/supabase-js';

assertServerOnly('lib/auth/session');

/**
 * Server-side session accessors.
 *
 * Always call `auth.getUser()` (validates the token with Supabase) instead of
 * trusting the cookie contents. Use these from Server Components, Route
 * Handlers and Server Actions.
 */

export async function getSession(): Promise<Session | null> {
  const supabase = await createClient();
  const {
    data: { session },
  } = await supabase.auth.getSession();
  return session;
}

export async function getCurrentUser(): Promise<User | null> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return user;
}

/** Returns the signed-in user or throws `UnauthorizedError`. */
export async function requireUser(): Promise<User> {
  const user = await getCurrentUser();
  if (!user) {
    throw new UnauthorizedError('You must be signed in to access this resource.');
  }
  return user;
}
