import type { PostgrestError } from '@supabase/supabase-js';
import {
  ConflictError,
  NotFoundError,
  NotAllowedError,
  RateLimitError,
  SupabaseServiceError,
  getErrorMessage,
} from '@/lib/errors/app-error';
import type { AppError } from '@/lib/errors/app-error';

/**
 * Normalizes Supabase / PostgREST failures into a predictable, typed shape so
 * downstream code never has to sniff raw library errors.
 *
 * PostgREST error codes map onto coarse-grained HTTP statuses; auth errors
 * carry their own `statusCode`. Everything else collapses into a generic
 * result with a safe, non-secret message.
 */

export interface ParsedSupabaseError {
  code: string | null;
  message: string;
  details: string | null;
  hint: string | null;
  httpStatus: number | null;
  isAuthError: boolean;
}

function isPostgrestError(error: unknown): error is PostgrestError {
  return (
    typeof error === 'object' &&
    error !== null &&
    'message' in error &&
    ('code' in error || 'details' in error || 'hint' in error) &&
    !('statusCode' in error)
  );
}

function isAuthError(error: unknown): boolean {
  return (
    typeof error === 'object' &&
    error !== null &&
    'statusCode' in error &&
    ('code' in error || 'message' in error)
  );
}

const POSTGREST_HTTP_STATUS: Record<string, number> = {
  PGRST116: 404,
  PGRST200: 404,
  PGRST301: 403,
  PGRST202: 403,
  PGRST203: 403,
  PGRST205: 403,
  PGRST207: 403,
  PGRST208: 403,
  PGRST209: 409,
  PGRST210: 409,
  PGRST211: 409,
  PGRST212: 409,
  PGRST213: 413,
  PGRST214: 429,
  PGRST217: 413,
  PGRST224: 400,
  PGRST225: 406,
  PGRST226: 406,
};

export function parseSupabaseError(error: unknown): ParsedSupabaseError {
  if (isPostgrestError(error)) {
    const code = error.code ?? null;
    return {
      code,
      message: error.message,
      details: error.details ?? null,
      hint: error.hint ?? null,
      httpStatus: code ? (POSTGREST_HTTP_STATUS[code] ?? null) : null,
      isAuthError: false,
    };
  }

  if (isAuthError(error)) {
    const record = error as Record<string, unknown>;
    return {
      code: typeof record.code === 'string' ? record.code : null,
      message:
        typeof record.message === 'string'
          ? record.message
          : 'A Supabase authentication error occurred.',
      details: null,
      hint: null,
      httpStatus: typeof record.statusCode === 'number' ? record.statusCode : null,
      isAuthError: true,
    };
  }

  return {
    code: null,
    message: getErrorMessage(error, 'A Supabase error occurred.'),
    details: null,
    hint: null,
    httpStatus: null,
    isAuthError: false,
  };
}

export function toAppErrorFromSupabase(error: unknown): AppError {
  const parsed = parseSupabaseError(error);

  if (parsed.httpStatus === 404) {
    return new NotFoundError(parsed.message, { cause: error });
  }
  if (parsed.httpStatus === 403 || parsed.httpStatus === 401) {
    return new NotAllowedError(parsed.message, { cause: error });
  }
  if (parsed.httpStatus === 409) {
    return new ConflictError(parsed.message, { cause: error });
  }
  if (parsed.httpStatus === 429) {
    return new RateLimitError(parsed.message, { cause: error });
  }

  return new SupabaseServiceError(parsed.message, {
    cause: error,
    details: { code: parsed.code, hint: parsed.hint, httpStatus: parsed.httpStatus },
  });
}
