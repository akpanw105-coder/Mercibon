import { AppError, getErrorMessage } from '@/lib/errors/app-error';
import { ErrorCodes } from '@/lib/errors/error-codes';
import { isRecord } from '@/lib/validators';

/**
 * Auth error mapping.
 *
 * Turns raw Supabase auth errors into friendly, user-safe messages and typed
 * `AppError` instances. Never surfaces raw error payloads to the UI.
 */

function getCode(error: unknown): string | null {
  if (!isRecord(error)) {
    return null;
  }
  return typeof error.code === 'string' ? error.code : null;
}

function getRawMessage(error: unknown): string {
  if (!isRecord(error)) {
    return '';
  }
  return typeof error.message === 'string' ? error.message : '';
}

/** Maps a raw auth error to a friendly, human-readable message. */
export function getAuthErrorMessage(error: unknown, fallback = 'Authentication failed.'): string {
  const code = getCode(error);
  const message = getRawMessage(error);

  switch (code) {
    case 'invalid_credentials':
      return 'Invalid email or password. Please check your credentials and try again.';
    case 'email_not_confirmed':
      return 'Your email has not been verified yet. Check your inbox and confirm your address before signing in.';
    case 'user_already_exists':
      return 'An account with this email already exists. Try signing in instead.';
    case 'weak_password':
      return 'Password is too weak. Please use at least 6 characters.';
    case 'over_email_send_rate_limit':
      return 'Too many requests. Please wait a moment and try again.';
    case 'otp_expired':
      return 'This password reset link has expired. Please request a new one.';
    case 'session_expired':
    case 'refresh_token_not_found':
      return 'Your session has expired. Please sign in again.';
    case 'validation_failed':
      return 'Please check your input and try again.';
  }

  if (/at least 6 characters|password.*6 characters/i.test(message)) {
    return 'Password should be at least 6 characters.';
  }
  if (/already registered|already exists|email.*taken/i.test(message)) {
    return 'An account with this email already exists.';
  }
  if (/not confirmed|verify your email/i.test(message)) {
    return 'Please verify your email address before signing in.';
  }
  if (/invalid login credentials|invalid.*email.*password/i.test(message)) {
    return 'Invalid email or password.';
  }

  const normalized = message.toLowerCase();
  if (
    normalized.includes('failed to fetch') ||
    normalized.includes('fetch failed') ||
    normalized.includes('networkerror') ||
    normalized.includes('load failed') ||
    normalized.includes('network error') ||
    normalized.includes('unable to connect')
  ) {
    return 'Network error. Please check your internet connection and try again.';
  }

  return getErrorMessage(error, fallback);
}

/** Wraps a raw auth error in an `AppError` with a safe, friendly message. */
export function toAuthAppError(error: unknown, fallback = 'Authentication failed.'): AppError {
  return new AppError(getAuthErrorMessage(error, fallback), {
    code: ErrorCodes.AUTH_ERROR,
    cause: error,
  });
}
