import { PAGINATION_DEFAULTS } from '@/lib/constants/app';
import type { PaginationMeta, PaginatedResult } from '@/lib/responses';

/**
 * Pagination helpers shared by UI, services and (future) repositories.
 * Framework-free: works with URLSearchParams and plain objects alike.
 */

export interface PaginationParams {
  readonly page: number;
  readonly pageSize: number;
}

export interface PaginationQuery {
  readonly page?: string | number | null | undefined;
  readonly pageSize?: string | number | null | undefined;
  readonly limit?: string | number | null | undefined;
}

function toPositiveInt(value: string | number | null | undefined, fallback: number): number {
  const parsed = typeof value === 'number' ? value : Number(value);
  if (!Number.isInteger(parsed) || parsed < 1) {
    return fallback;
  }
  return parsed;
}

/**
 * Parses and clamps pagination from a query object (e.g. `searchParams`).
 * `pageSize` is capped at `maxPageSize` to protect queries from abuse.
 */
export function parsePagination(
  query: PaginationQuery | null | undefined,
  maxPageSize = PAGINATION_DEFAULTS.maxPageSize,
): PaginationParams {
  const rawPage = query?.page;
  const rawLimit = query?.pageSize ?? query?.limit;

  const page = toPositiveInt(rawPage, PAGINATION_DEFAULTS.page);
  const pageSize = Math.min(
    toPositiveInt(rawLimit, PAGINATION_DEFAULTS.pageSize),
    maxPageSize,
  );

  return { page, pageSize };
}

/** Computes the inclusive Supabase `.range()` bounds for a page. */
export function toRange(page: number, pageSize: number): { from: number; to: number } {
  const safePage = toPositiveInt(page, PAGINATION_DEFAULTS.page) - 1;
  const safePageSize = toPositiveInt(pageSize, PAGINATION_DEFAULTS.pageSize);
  const from = safePage * safePageSize;
  return { from, to: from + safePageSize - 1 };
}

/** Builds `PaginationMeta` from the total item count and current page params. */
export function toPaginationMeta(totalItems: number, page: number, pageSize: number): PaginationMeta {
  const safeTotal = Math.max(0, Math.floor(totalItems));
  const safePageSize = toPositiveInt(pageSize, PAGINATION_DEFAULTS.pageSize);
  const totalPages = Math.max(1, Math.ceil(safeTotal / safePageSize));
  const safePage = Math.min(toPositiveInt(page, PAGINATION_DEFAULTS.page), totalPages);

  return {
    page: safePage,
    pageSize: safePageSize,
    totalItems: safeTotal,
    totalPages,
    hasNextPage: safePage < totalPages,
    hasPreviousPage: safePage > 1,
  };
}

/** Wraps an item list into a typed `PaginatedResult`. */
export function toPaginatedResult<T>(
  items: T[],
  totalItems: number,
  page: number,
  pageSize: number,
): PaginatedResult<T> {
  const meta = toPaginationMeta(totalItems, page, pageSize);
  return { items, ...meta };
}
