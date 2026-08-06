import { ErrorCodes, type ErrorCode } from '@/lib/errors/error-codes';

/**
 * Base error classes for application code.
 *
 * - `AppError` is the base class for every error raised by application code.
 * - Each subclass maps onto one coarse-grained `ErrorCode` so UI, services and
 *   future API routes can react without sniffing raw library errors.
 *
 * Never attach secret values to an error object's `details`.
 */

export interface AppErrorOptions {
  code?: ErrorCode;
  cause?: unknown;
  details?: unknown;
}

export class AppError extends Error {
  readonly code: ErrorCode;
  readonly details: unknown;
  readonly isOperational: boolean;

  constructor(message: string, options: AppErrorOptions = {}) {
    super(message, { cause: options.cause });
    this.name = 'AppError';
    this.code = options.code ?? ErrorCodes.UNKNOWN;
    this.details = options.details;
    this.isOperational = true;
  }
}

export class EnvironmentError extends AppError {
  constructor(message: string, options: AppErrorOptions = {}) {
    super(message, { ...options, code: options.code ?? ErrorCodes.ENV_MISSING });
    this.name = 'EnvironmentError';
  }
}

export class ConfigurationError extends AppError {
  constructor(message: string, options: AppErrorOptions = {}) {
    super(message, { ...options, code: options.code ?? ErrorCodes.CONFIG_ERROR });
    this.name = 'ConfigurationError';
  }
}

export class ValidationError extends AppError {
  constructor(message: string, options: AppErrorOptions = {}) {
    super(message, { ...options, code: options.code ?? ErrorCodes.VALIDATION_ERROR });
    this.name = 'ValidationError';
  }
}

export class NotFoundError extends AppError {
  constructor(message: string, options: AppErrorOptions = {}) {
    super(message, { ...options, code: options.code ?? ErrorCodes.NOT_FOUND });
    this.name = 'NotFoundError';
  }
}

export class NotAllowedError extends AppError {
  constructor(message: string, options: AppErrorOptions = {}) {
    super(message, { ...options, code: options.code ?? ErrorCodes.NOT_ALLOWED });
    this.name = 'NotAllowedError';
  }
}

export class UnauthorizedError extends AppError {
  constructor(message: string, options: AppErrorOptions = {}) {
    super(message, { ...options, code: options.code ?? ErrorCodes.UNAUTHORIZED });
    this.name = 'UnauthorizedError';
  }
}

export class RateLimitError extends AppError {
  constructor(message: string, options: AppErrorOptions = {}) {
    super(message, { ...options, code: options.code ?? ErrorCodes.RATE_LIMITED });
    this.name = 'RateLimitError';
  }
}

export class ConflictError extends AppError {
  constructor(message: string, options: AppErrorOptions = {}) {
    super(message, { ...options, code: options.code ?? ErrorCodes.CONFLICT });
    this.name = 'ConflictError';
  }
}

export class NotImplementedError extends AppError {
  constructor(message: string, options: AppErrorOptions = {}) {
    super(message, { ...options, code: options.code ?? ErrorCodes.NOT_IMPLEMENTED });
    this.name = 'NotImplementedError';
  }
}

export class SupabaseServiceError extends AppError {
  constructor(message: string, options: AppErrorOptions = {}) {
    super(message, { ...options, code: options.code ?? ErrorCodes.SUPABASE_ERROR });
    this.name = 'SupabaseServiceError';
  }
}

export function isAppError(error: unknown): error is AppError {
  return error instanceof AppError;
}

export function getErrorMessage(
  error: unknown,
  fallback = 'An unexpected error occurred.',
): string {
  if (error instanceof Error && error.message.trim().length > 0) {
    return error.message;
  }
  if (typeof error === 'string' && error.trim().length > 0) {
    return error;
  }
  return fallback;
}

export function toAppError(error: unknown): AppError {
  if (error instanceof AppError) {
    return error;
  }
  if (error instanceof Error) {
    return new AppError(error.message, { code: ErrorCodes.UNKNOWN, cause: error });
  }
  return new AppError(getErrorMessage(error), { code: ErrorCodes.UNKNOWN, cause: error });
}

export function assertNever(value: never, message = 'Reached unreachable code.'): never {
  throw new ConfigurationError(message);
}
