import type { AppError } from '@/lib/errors/app-error';

/**
 * Discriminated result returned by every repository method.
 *
 * Repositories never throw for expected failures — they return a
 * `RepositoryResult` so callers can pattern-match on `data` vs `error`.
 */
export interface RepositoryResult<T> {
  readonly data: T | null;
  readonly error: AppError | null;
}

export type RepositoryResultOk<T> = { readonly data: T; readonly error: null };
export type RepositoryResultErr = { readonly data: null; readonly error: AppError };

export function repositoryOk<T>(data: T): RepositoryResultOk<T> {
  return { data, error: null };
}

export function repositoryFail<T = never>(error: AppError): RepositoryResultErr {
  return { data: null, error };
}
