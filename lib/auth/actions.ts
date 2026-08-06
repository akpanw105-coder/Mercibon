'use server';

import {
  register as registerService,
  login as loginService,
  logout as logoutService,
  forgotPassword as forgotPasswordService,
  resetPassword as resetPasswordService,
  type RegisterInput,
} from '@/lib/auth/auth';
import { isEmail, isNonEmptyString } from '@/lib/validators';
import { ValidationError } from '@/lib/errors/app-error';
import { fail, type ServiceResult } from '@/lib/responses';

/**
 * Server Actions for the Phase 4 auth pages.
 *
 * Client components import these instead of calling Supabase directly. Input
 * is validated here (never trust the browser), and every call returns a
 * `ServiceResult` so pages render consistent, friendly status feedback.
 */

export type LoginActionResult = ServiceResult<{ readonly user: import('@supabase/supabase-js').User | null }>;

export async function loginAction(email: string, password: string): Promise<LoginActionResult> {
  const normalizedEmail = email.trim().toLowerCase();

  if (!isNonEmptyString(normalizedEmail) || !isEmail(normalizedEmail)) {
    return fail(new ValidationError('Please enter a valid email address.'));
  }
  if (!isNonEmptyString(password)) {
    return fail(new ValidationError('Please enter your password.'));
  }
  if (password.length < 6) {
    return fail(new ValidationError('Password should be at least 6 characters.'));
  }

  return loginService({ email: normalizedEmail, password });
}

export async function registerAction(
  input: RegisterInput,
): Promise<ServiceResult<import('@/lib/auth/auth').RegisterResult>> {
  const email = input.email.trim().toLowerCase();
  const fullName = input.fullName.trim();

  if (!isNonEmptyString(fullName)) {
    return fail(new ValidationError('Please enter your full name.'));
  }
  if (!isNonEmptyString(email) || !isEmail(email)) {
    return fail(new ValidationError('Please enter a valid email address.'));
  }
  if (input.password.length < 6) {
    return fail(new ValidationError('Password should be at least 6 characters.'));
  }

  return registerService({
    ...input,
    email,
    fullName,
    phone: input.phone?.trim() || undefined,
    businessName: input.businessName?.trim() || undefined,
  });
}

export async function logoutAction(): Promise<ServiceResult<null>> {
  return logoutService();
}

export async function forgotPasswordAction(
  email: string,
  redirectTo: string,
): Promise<ServiceResult<null>> {
  const normalizedEmail = email.trim().toLowerCase();

  if (!isNonEmptyString(normalizedEmail) || !isEmail(normalizedEmail)) {
    return fail(new ValidationError('Please enter a valid email address.'));
  }

  return forgotPasswordService(normalizedEmail, redirectTo);
}

export async function resetPasswordAction(
  newPassword: string,
): Promise<ServiceResult<{ readonly user: import('@supabase/supabase-js').User | null }>> {
  if (!isNonEmptyString(newPassword)) {
    return fail(new ValidationError('Please enter a new password.'));
  }
  if (newPassword.length < 6) {
    return fail(new ValidationError('Password should be at least 6 characters.'));
  }

  return resetPasswordService(newPassword);
}
