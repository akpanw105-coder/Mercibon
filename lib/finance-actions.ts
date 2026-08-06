'use server';

import { FinanceRepository } from '@/lib/repositories';
import {
  FINANCE_ENTRY_TYPES,
  FINANCE_SORT_OPTIONS,
  toCashFlowView,
  toCashbookView,
  toDailySummaryView,
  toFinanceEntryView,
  toFinanceSummaryView,
  toLedgerEntryView,
  toMonthlySummaryView,
  toPayableView,
  toPaymentMethodBreakdownView,
  toProfitLossView,
  toReceivableView,
  toTopExpenseCategoryView,
  toYearlySummaryView,
  type CashbookView,
  type CashFlowView,
  type DailySummaryView,
  type FinanceEntryTypeView,
  type FinanceEntryView,
  type FinanceSortOptionView,
  type FinanceSummaryView,
  type LedgerEntryView,
  type MonthlySummaryView,
  type PayableView,
  type PaymentMethodBreakdownView,
  type ProfitLossView,
  type ReceivableView,
  type TopExpenseCategoryView,
  type YearlySummaryView,
} from '@/lib/finance-view';
import { createClient } from '@/lib/supabase/server';
import { toPaginatedResult } from '@/lib/utils/pagination';
import type { PaginatedResult } from '@/lib/responses';
import { fail, ok, type ServiceResult } from '@/lib/responses';
import { ValidationError, toAppError } from '@/lib/errors/app-error';
import { isNonEmptyString, isOneOf } from '@/lib/validators';

/**
 * Server Actions for Module 7A — Finance Backend.
 *
 * Client pages import these instead of talking to Supabase directly. Input is
 * validated here (never trust the browser) before any query, and every call
 * returns a `ServiceResult` so the UI can render consistent success/error
 * feedback. All reads go through the read-only `FinanceRepository`, which uses
 * the RLS-aware server client — the service-role key is never exposed to the
 * browser. This module is read-only; write actions live with their writers
 * (Sales creates `INCOME` entries, Purchases creates `EXPENSE` entries).
 */

export interface FinanceListQuery {
  readonly page?: string | number | null;
  readonly pageSize?: string | number | null;
  readonly search?: string;
  readonly entryType?: string;
  readonly accountName?: string;
  readonly referenceType?: string;
  readonly fromDate?: string;
  readonly toDate?: string;
  readonly sortBy?: string;
}

export interface CashbookQuery {
  readonly page?: string | number | null;
  readonly pageSize?: string | number | null;
  readonly search?: string;
  readonly referenceType?: string;
  readonly fromDate?: string;
  readonly toDate?: string;
  readonly sortBy?: string;
}

export interface CashFlowQuery {
  readonly fromDate?: string;
  readonly toDate?: string;
  readonly groupBy?: string;
}

export interface ProfitLossQuery {
  readonly fromDate?: string;
  readonly toDate?: string;
}

export interface SummarySeriesQuery {
  readonly count?: string | number | null;
}

type ServiceClient = Awaited<ReturnType<typeof createClient>>;

function repositories(client: ServiceClient) {
  return {
    finance: new FinanceRepository(client),
  };
}

function isDateString(value: string): boolean {
  return value.length >= 10 && !Number.isNaN(new Date(value).getTime());
}

function clamp(value: number, min: number, max: number, fallback: number): number {
  if (!Number.isFinite(value)) {
    return fallback;
  }
  return Math.min(Math.max(Math.trunc(value), min), max);
}

function parsePageSize(value: string | number | null | undefined): number {
  return Math.min(Number(value ?? '') || 20, 100);
}

/** Validates an optional entry-type filter against the enum options. */
function validateEntryType(value: string | undefined): FinanceEntryTypeView | undefined {
  if (!value) {
    return undefined;
  }
  if (!isOneOf(value, FINANCE_ENTRY_TYPES)) {
    throw new ValidationError('Unknown finance entry type filter.');
  }
  return value;
}

/** Validates an optional sort option against the supported keys. */
function validateSortBy(value: string | undefined): FinanceSortOptionView | undefined {
  if (!value) {
    return undefined;
  }
  if (!isOneOf(value, FINANCE_SORT_OPTIONS)) {
    throw new ValidationError('Unknown sort option.');
  }
  return value;
}

/** Validates an optional date-range bound (expects a `YYYY-MM-DD` string). */
function validateDate(value: string | undefined, field: string): string | undefined {
  if (!value) {
    return undefined;
  }
  const trimmed = value.trim();
  if (!isDateString(trimmed)) {
    throw new ValidationError(`"${field}" must be a valid date.`);
  }
  return trimmed.slice(0, 10);
}

/** Dashboard-style aggregates over the finance ledger and balances. */
export async function getFinanceSummary(): Promise<ServiceResult<FinanceSummaryView>> {
  try {
    const client = await createClient();
    const { finance } = repositories(client);
    const result = await finance.getSummaryStats();
    return result.error ? fail(result.error) : ok(toFinanceSummaryView(result.data));
  } catch (error) {
    return fail(toAppError(error));
  }
}

/** Paginated, searchable and filterable finance entries. */
export async function getFinanceEntries(
  query: FinanceListQuery,
): Promise<ServiceResult<PaginatedResult<FinanceEntryView>>> {
  try {
    const page = Number(query.page ?? '') || 1;
    const pageSize = parsePageSize(query.pageSize);

    const client = await createClient();
    const { finance } = repositories(client);
    const result = await finance.search({
      page,
      pageSize,
      search: query.search?.trim() || undefined,
      entryType: validateEntryType(query.entryType) ?? '',
      accountName: query.accountName?.trim() || undefined,
      referenceType: query.referenceType?.trim() || undefined,
      fromDate: validateDate(query.fromDate, 'fromDate'),
      toDate: validateDate(query.toDate, 'toDate'),
      sortBy: validateSortBy(query.sortBy),
    });

    if (result.error) {
      return fail(result.error);
    }
    return ok(
      toPaginatedResult(
        result.data.items.map(toFinanceEntryView),
        result.data.total,
        page,
        pageSize,
      ),
    );
  } catch (error) {
    return fail(toAppError(error));
  }
}

/** Only INCOME entries, filtered / sorted / paginated like `getFinanceEntries`. */
export async function getIncomeEntries(
  query: FinanceListQuery,
): Promise<ServiceResult<PaginatedResult<FinanceEntryView>>> {
  try {
    const page = Number(query.page ?? '') || 1;
    const pageSize = parsePageSize(query.pageSize);

    const client = await createClient();
    const { finance } = repositories(client);
    const result = await finance.getIncomeEntries({
      page,
      pageSize,
      search: query.search?.trim() || undefined,
      accountName: query.accountName?.trim() || undefined,
      referenceType: query.referenceType?.trim() || undefined,
      fromDate: validateDate(query.fromDate, 'fromDate'),
      toDate: validateDate(query.toDate, 'toDate'),
      sortBy: validateSortBy(query.sortBy),
    });

    if (result.error) {
      return fail(result.error);
    }
    return ok(
      toPaginatedResult(
        result.data.items.map(toFinanceEntryView),
        result.data.total,
        page,
        pageSize,
      ),
    );
  } catch (error) {
    return fail(toAppError(error));
  }
}

/** Only EXPENSE entries, filtered / sorted / paginated like `getFinanceEntries`. */
export async function getExpenseEntries(
  query: FinanceListQuery,
): Promise<ServiceResult<PaginatedResult<FinanceEntryView>>> {
  try {
    const page = Number(query.page ?? '') || 1;
    const pageSize = parsePageSize(query.pageSize);

    const client = await createClient();
    const { finance } = repositories(client);
    const result = await finance.getExpenseEntries({
      page,
      pageSize,
      search: query.search?.trim() || undefined,
      accountName: query.accountName?.trim() || undefined,
      referenceType: query.referenceType?.trim() || undefined,
      fromDate: validateDate(query.fromDate, 'fromDate'),
      toDate: validateDate(query.toDate, 'toDate'),
      sortBy: validateSortBy(query.sortBy),
    });

    if (result.error) {
      return fail(result.error);
    }
    return ok(
      toPaginatedResult(
        result.data.items.map(toFinanceEntryView),
        result.data.total,
        page,
        pageSize,
      ),
    );
  } catch (error) {
    return fail(toAppError(error));
  }
}

/** The recent ledger, newest first, each row carrying its running balance. */
export async function getLedger(limit = 50): Promise<ServiceResult<LedgerEntryView[]>> {
  try {
    const client = await createClient();
    const { finance } = repositories(client);
    const result = await finance.getLedger(limit);
    return result.error ? fail(result.error) : ok(result.data.map(toLedgerEntryView));
  } catch (error) {
    return fail(toAppError(error));
  }
}

/** The cashbook: only cash-account entries plus the opening/closing position. */
export async function getCashbook(
  query: CashbookQuery,
): Promise<ServiceResult<CashbookView>> {
  try {
    const page = Number(query.page ?? '') || 1;
    const pageSize = parsePageSize(query.pageSize);

    const client = await createClient();
    const { finance } = repositories(client);
    const result = await finance.getCashbook({
      page,
      pageSize,
      search: query.search?.trim() || undefined,
      referenceType: query.referenceType?.trim() || undefined,
      fromDate: validateDate(query.fromDate, 'fromDate'),
      toDate: validateDate(query.toDate, 'toDate'),
      sortBy: validateSortBy(query.sortBy),
    });

    return result.error ? fail(result.error) : ok(toCashbookView(result.data));
  } catch (error) {
    return fail(toAppError(error));
  }
}

/** Every customer with an outstanding credit balance, biggest debt first. */
export async function getReceivables(limit = 100): Promise<ServiceResult<ReceivableView[]>> {
  try {
    const client = await createClient();
    const { finance } = repositories(client);
    const result = await finance.getReceivables(limit);
    return result.error ? fail(result.error) : ok(result.data.map(toReceivableView));
  } catch (error) {
    return fail(toAppError(error));
  }
}

/** Every supplier with an outstanding payable balance, biggest debt first. */
export async function getPayables(limit = 100): Promise<ServiceResult<PayableView[]>> {
  try {
    const client = await createClient();
    const { finance } = repositories(client);
    const result = await finance.getPayables(limit);
    return result.error ? fail(result.error) : ok(result.data.map(toPayableView));
  } catch (error) {
    return fail(toAppError(error));
  }
}

/** A cash-flow series over the requested range, bucketed by day or month. */
export async function getCashFlow(
  query: CashFlowQuery = {},
): Promise<ServiceResult<CashFlowView>> {
  try {
    if (query.groupBy && !isOneOf(query.groupBy, ['day', 'month'])) {
      return fail(new ValidationError('Unknown cash-flow grouping.'));
    }
    const client = await createClient();
    const { finance } = repositories(client);
    const result = await finance.getCashFlow({
      fromDate: validateDate(query.fromDate, 'fromDate'),
      toDate: validateDate(query.toDate, 'toDate'),
      groupBy: query.groupBy as 'day' | 'month' | undefined,
    });
    return result.error ? fail(result.error) : ok(toCashFlowView(result.data));
  } catch (error) {
    return fail(toAppError(error));
  }
}

/** A profit & loss statement derived from the signed finance ledger. */
export async function getProfitLoss(
  query: ProfitLossQuery = {},
): Promise<ServiceResult<ProfitLossView>> {
  try {
    const client = await createClient();
    const { finance } = repositories(client);
    const result = await finance.getProfitLoss({
      fromDate: validateDate(query.fromDate, 'fromDate'),
      toDate: validateDate(query.toDate, 'toDate'),
    });
    return result.error ? fail(result.error) : ok(toProfitLossView(result.data));
  } catch (error) {
    return fail(toAppError(error));
  }
}

/** Daily revenue/expense series over the trailing window. */
export async function getDailySummary(
  query: SummarySeriesQuery = {},
): Promise<ServiceResult<DailySummaryView>> {
  try {
    const days = clamp(Number(query.count ?? '') || 30, 1, 90, 30);
    const client = await createClient();
    const { finance } = repositories(client);
    const result = await finance.getDailySummary(days);
    return result.error ? fail(result.error) : ok(toDailySummaryView(result.data));
  } catch (error) {
    return fail(toAppError(error));
  }
}

/** Monthly revenue/expense series over the trailing window. */
export async function getMonthlySummary(
  query: SummarySeriesQuery = {},
): Promise<ServiceResult<MonthlySummaryView>> {
  try {
    const months = clamp(Number(query.count ?? '') || 6, 1, 36, 6);
    const client = await createClient();
    const { finance } = repositories(client);
    const result = await finance.getMonthlySummary(months);
    return result.error ? fail(result.error) : ok(toMonthlySummaryView(result.data));
  } catch (error) {
    return fail(toAppError(error));
  }
}

/** Yearly revenue/expense series over the trailing window. */
export async function getYearlySummary(
  query: SummarySeriesQuery = {},
): Promise<ServiceResult<YearlySummaryView>> {
  try {
    const years = clamp(Number(query.count ?? '') || 5, 1, 10, 5);
    const client = await createClient();
    const { finance } = repositories(client);
    const result = await finance.getYearlySummary(years);
    return result.error ? fail(result.error) : ok(toYearlySummaryView(result.data));
  } catch (error) {
    return fail(toAppError(error));
  }
}

/** Top expense categories by total spend, with share of expenses. */
export async function getTopExpenseCategories(
  query: ProfitLossQuery = {},
  limit = 8,
): Promise<ServiceResult<TopExpenseCategoryView[]>> {
  try {
    const client = await createClient();
    const { finance } = repositories(client);
    const result = await finance.getTopExpenseCategories(
      validateDate(query.fromDate, 'fromDate'),
      validateDate(query.toDate, 'toDate'),
      limit,
    );
    return result.error
      ? fail(result.error)
      : ok(result.data.map(toTopExpenseCategoryView));
  } catch (error) {
    return fail(toAppError(error));
  }
}

/** Income/expense/net split by payment account (Cash vs Bank vs Other). */
export async function getPaymentMethodBreakdown(
  query: ProfitLossQuery = {},
): Promise<ServiceResult<PaymentMethodBreakdownView>> {
  try {
    const client = await createClient();
    const { finance } = repositories(client);
    const result = await finance.getPaymentMethodBreakdown(
      validateDate(query.fromDate, 'fromDate'),
      validateDate(query.toDate, 'toDate'),
    );
    return result.error ? fail(result.error) : ok(toPaymentMethodBreakdownView(result.data));
  } catch (error) {
    return fail(toAppError(error));
  }
}

/** A single finance entry by primary key (used for edit/audit lookups). */
export async function getFinanceEntry(
  id: string,
): Promise<ServiceResult<FinanceEntryView>> {
  try {
    if (!isNonEmptyString(id)) {
      return fail(new ValidationError('"id" must be a non-empty string.'));
    }
    const client = await createClient();
    const { finance } = repositories(client);
    const result = await finance.getById(id);
    return result.error ? fail(result.error) : ok(toFinanceEntryView(result.data));
  } catch (error) {
    return fail(toAppError(error));
  }
}
