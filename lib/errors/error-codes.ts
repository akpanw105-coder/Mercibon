/**
 * Canonical error codes shared across the whole system (UI, services,
 * repositories and future API routes).
 *
 * Codes are coarse-grained and stable on purpose: they are serialized into
 * logs and API responses, so never rename or remove a value once it is in use.
 */

export const ErrorCodes = {
  ENV_MISSING: 'ENV_MISSING',
  ENV_INVALID: 'ENV_INVALID',
  CONFIG_ERROR: 'CONFIG_ERROR',
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  NOT_FOUND: 'NOT_FOUND',
  NOT_ALLOWED: 'NOT_ALLOWED',
  UNAUTHORIZED: 'UNAUTHORIZED',
  RATE_LIMITED: 'RATE_LIMITED',
  CONFLICT: 'CONFLICT',
  NOT_IMPLEMENTED: 'NOT_IMPLEMENTED',
  SUPABASE_ERROR: 'SUPABASE_ERROR',
  AUTH_ERROR: 'AUTH_ERROR',
  UNKNOWN: 'UNKNOWN',
} as const;

export type ErrorCode = (typeof ErrorCodes)[keyof typeof ErrorCodes];
