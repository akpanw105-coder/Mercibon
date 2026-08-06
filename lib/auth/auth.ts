import { createClient } from '@/lib/supabase/server';
import { ok, fail, type ServiceResult } from '@/lib/responses';
import { toAuthAppError } from '@/lib/auth/errors';
import { DEFAULT_REGISTRATION_ROLE } from '@/lib/auth/constants';
import { assertServerOnly } from '@/lib/runtime';
import type { User } from '@supabase/supabase-js';

assertServerOnly('lib/auth/auth');

/**
 * Server-side authentication service.
 *
 * The Phase 4 UI pages talk to Supabase through the browser client, but the
 * same operations are exposed here as a reusable service so future Route
 * Handlers and Server Actions share one implementation. Errors are normalized
 * to `ServiceResult` with friendly, non-secret messages.
 */

export interface RegisterInput {
  readonly email: string;
  readonly password: string;
  readonly fullName: string;
  readonly phone?: string;
  readonly businessName?: string;
}

export interface LoginInput {
  readonly email: string;
  readonly password: string;
}

export interface RegisterResult {
  readonly user: User | null;
  readonly needsEmailConfirmation: boolean;
}

export interface LoginResult {
  readonly user: User | null;
}

export { getCurrentUser } from '@/lib/auth/session';

export async function register(
  input: RegisterInput,
  options?: { readonly emailRedirectTo?: string },
): Promise<ServiceResult<RegisterResult>> {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.signUp({
      email: input.email,
      password: input.password,
      options: {
        emailRedirectTo: options?.emailRedirectTo,
        data: {
          full_name: input.fullName,
          phone: input.phone ?? null,
          business_name: input.businessName ?? null,
          role: DEFAULT_REGISTRATION_ROLE,
        },
      },
    });

    if (error) {
      return fail(toAuthAppError(error, 'Unable to create your account.'));
    }

    return ok({
      user: data.user,
      needsEmailConfirmation: data.session == null && data.user != null,
    });
  } catch (error) {
    return fail(toAuthAppError(error, 'Unable to create your account.'));
  }
}

export async function login(input: LoginInput): Promise<ServiceResult<LoginResult>> {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.signInWithPassword(input);

    if (error) {
      return fail(toAuthAppError(error, 'Unable to sign in.'));
    }

    return ok({ user: data.user });
  } catch (error) {
    return fail(toAuthAppError(error, 'Unable to sign in.'));
  }
}

export async function logout(): Promise<ServiceResult<null>> {
  try {
    const supabase = await createClient();
    const { error } = await supabase.auth.signOut();

    if (error) {
      return fail(toAuthAppError(error, 'Unable to sign out.'));
    }

    return ok(null);
  } catch (error) {
    return fail(toAuthAppError(error, 'Unable to sign out.'));
  }
}

export async function forgotPassword(
  email: string,
  redirectTo: string,
): Promise<ServiceResult<null>> {
  try {
    const supabase = await createClient();
    const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo });

    if (error) {
      return fail(toAuthAppError(error, 'Unable to send a password reset link.'));
    }

    return ok(null);
  } catch (error) {
    return fail(toAuthAppError(error, 'Unable to send a password reset link.'));
  }
}

export async function resetPassword(newPassword: string): Promise<ServiceResult<LoginResult>> {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.updateUser({ password: newPassword });

    if (error) {
      return fail(toAuthAppError(error, 'Unable to update your password.'));
    }

    return ok({ user: data.user });
  } catch (error) {
    return fail(toAuthAppError(error, 'Unable to update your password.'));
  }
}
