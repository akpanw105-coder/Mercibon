import { AppError, isAppError, getErrorMessage, toAppError } from '@/lib/errors/app-error';

/**
 * Shared response contracts.
 *
 * Every service / repository returns one of the discriminated `ServiceResult`
 * shapes so callers can reason about success and failure explicitly instead
 * of relying on thrown exceptions. HTTP-facing helpers (`ApiResponse`) are
 * provided for the future Route Handler phase.
 */

export type ServiceResult<T> = ServiceResultOk<T> | ServiceResultErr;

export interface ServiceResultOk<T> {
  readonly data: T;
  readonly error: null;
}

export interface ServiceResultErr {
  readonly data: null;
  readonly error: AppError;
}

export function ok<T>(data: T): ServiceResultOk<T> {
  return { data, error: null };
}

export function fail<T = never>(error: AppError): ServiceResultErr {
  return { data: null, error };
}

export function toServiceResult<T>(data: T, error: unknown): ServiceResult<T> {
  if (error) {
    return fail(isAppError(error) ? error : toAppError(error));
  }
  return ok(data);
}

export interface PaginationMeta {
  readonly page: number;
  readonly pageSize: number;
  readonly totalItems: number;
  readonly totalPages: number;
  readonly hasNextPage: boolean;
  readonly hasPreviousPage: boolean;
}

export interface PaginatedResult<T> extends PaginationMeta {
  readonly items: T[];
}

export interface ApiErrorBody {
  readonly code: string;
  readonly message: string;
  readonly details?: unknown;
}

export interface ApiResponse<T> {
  readonly success: boolean;
  readonly data?: T;
  readonly error?: ApiErrorBody;
}

export function okResponse<T>(data: T): ApiResponse<T> {
  return { success: true, data };
}

export function errorResponse(error: unknown): ApiResponse<never> {
  const appError = isAppError(error) ? error : toAppError(error);
  const body: ApiErrorBody =
    appError.details !== undefined
      ? { code: appError.code, message: getErrorMessage(appError), details: appError.details }
      : { code: appError.code, message: getErrorMessage(appError) };
  return { success: false, error: body };
}
