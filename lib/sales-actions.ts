'use server';

import { SaleWorkflowRepository, SalesRepository, type SaleStatus, type PaymentMethod } from '@/lib/repositories';
import {
  PAYMENT_METHOD_OPTIONS,
  SALE_STATUS_OPTIONS,
  SALES_SORT_OPTIONS,
  SALES_TREND_PERIOD_OPTIONS,
  toCustomerSaleView,
  toProductSaleView,
  toSaleListItemView,
  toSalesSummaryView,
  toSalesTrendPointView,
  toSaleView,
  toTopCustomerView,
  toTopSellingProductView,
  type CustomerSaleView,
  type ProductSaleView,
  type SaleListItemView,
  type SaleStatusView,
  type SalesSortOption,
  type SalesSummaryView,
  type SalesTrendPointView,
  type SaleView,
  type TopCustomerView,
  type TopSellingProductView,
} from '@/lib/sales-view';
import { createClient } from '@/lib/supabase/server';
import { createClient as createAdminClient } from '@/lib/supabase/admin';
import { toPaginatedResult } from '@/lib/utils/pagination';
import type { PaginatedResult } from '@/lib/responses';
import { fail, ok, type ServiceResult } from '@/lib/responses';
import { ValidationError, toAppError } from '@/lib/errors/app-error';
import {
  isNonEmptyString,
  isNonNegativeNumber,
  isOneOf,
  isPositiveNumber,
  isUuid,
} from '@/lib/validators';

/**
 * Server Actions for Modules 6A & 6C — Sales Backend and Sales Workflow.
 *
 * Client pages import these instead of talking to Supabase directly. Input is
 * validated here (never trust the browser) before any query, and every call
 * returns a `ServiceResult` so the UI can render consistent success/error
 * feedback. Reads go through the read-only `SalesRepository`; the 6C write
 * actions (`createSale`, `cancelSale`) orchestrate the sale workflow through
 * `SaleWorkflowRepository`, which keeps finance writes on the service-role
 * client and inventory writes on the RLS-aware client — the service-role key
 * is never exposed to the browser.
 */

export interface SalesListQuery {
  readonly page?: string | number | null;
  readonly pageSize?: string | number | null;
  readonly search?: string;
  readonly status?: string;
  readonly paymentMethod?: string;
  readonly customerId?: string;
  readonly fromDate?: string;
  readonly toDate?: string;
  readonly sortBy?: string;
}

export interface SalesTrendQuery {
  readonly period?: string;
  readonly days?: string | number | null;
}

export interface CreateSaleItemFormInput {
  readonly productId: string;
  readonly unitName: string;
  readonly quantity: number;
  readonly unitPrice: number;
}

export interface CreateSaleFormInput {
  readonly invoiceNumber: string;
  readonly customerId?: string | null;
  readonly paymentMethod: PaymentMethod;
  readonly amountPaid: number;
  readonly discountAmount?: number;
  readonly dueDate?: string | null;
  readonly soldByStaffId?: string | null;
  readonly notes?: string | null;
  readonly items: readonly CreateSaleItemFormInput[];
}

type ServiceClient = Awaited<ReturnType<typeof createClient>>;

function repositories(client: ServiceClient) {
  return {
    sales: new SalesRepository(client),
    workflow: new SaleWorkflowRepository(client, () => createAdminClient()),
  };
}

function requireUuid(value: string, field: string): void {
  if (!isUuid(value)) {
    throw new ValidationError(`"${field}" is not a valid id.`);
  }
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

/** Validates an optional sale-status filter against the enum options. */
function validateStatus(value: string | undefined): SaleStatus | undefined {
  if (!value) {
    return undefined;
  }
  if (!isOneOf(value, SALE_STATUS_OPTIONS)) {
    throw new ValidationError('Unknown sale status filter.');
  }
  return value;
}

/** Validates an optional payment-method filter against the enum options. */
function validatePaymentMethod(value: string | undefined): PaymentMethod | undefined {
  if (!value) {
    return undefined;
  }
  if (!isOneOf(value, PAYMENT_METHOD_OPTIONS)) {
    throw new ValidationError('Unknown payment method filter.');
  }
  return value;
}

/** Validates an optional sort option against the supported keys. */
function validateSortBy(value: string | undefined): SalesSortOption | undefined {
  if (!value) {
    return undefined;
  }
  if (!isOneOf(value, SALES_SORT_OPTIONS)) {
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

/** Paginated, searchable and filterable sales ledger. */
export async function getSalesList(
  query: SalesListQuery,
): Promise<ServiceResult<PaginatedResult<SaleListItemView>>> {
  try {
    const page = Number(query.page ?? '') || 1;
    const pageSize = parsePageSize(query.pageSize);

    if (query.customerId && !isUuid(query.customerId)) {
      return fail(new ValidationError('Invalid customer id.'));
    }

    const client = await createClient();
    const { sales } = repositories(client);
    const result = await sales.search({
      page,
      pageSize,
      search: query.search?.trim() || undefined,
      status: validateStatus(query.status) ?? '',
      paymentMethod: validatePaymentMethod(query.paymentMethod) ?? '',
      customerId: query.customerId || undefined,
      fromDate: validateDate(query.fromDate, 'fromDate'),
      toDate: validateDate(query.toDate, 'toDate'),
      sortBy: validateSortBy(query.sortBy),
    });

    if (result.error) {
      return fail(result.error);
    }
    return ok(
      toPaginatedResult(
        result.data.items.map(toSaleListItemView),
        result.data.total,
        page,
        pageSize,
      ),
    );
  } catch (error) {
    return fail(toAppError(error));
  }
}

/** Dashboard-style aggregates over the sales ledger. */
export async function getSalesSummary(): Promise<ServiceResult<SalesSummaryView>> {
  try {
    const client = await createClient();
    const { sales } = repositories(client);
    const result = await sales.getSummaryStats();
    return result.error ? fail(result.error) : ok(toSalesSummaryView(result.data));
  } catch (error) {
    return fail(toAppError(error));
  }
}

/** Returns a single sale (invoice) with its customer and line items. */
export async function getSaleDetail(id: string): Promise<ServiceResult<SaleView>> {
  try {
    requireUuid(id, 'id');
    const client = await createClient();
    const { sales } = repositories(client);
    const result = await sales.getById(id);
    return result.error ? fail(result.error) : ok(toSaleView(result.data));
  } catch (error) {
    return fail(toAppError(error));
  }
}

/** Looks up a single sale by its human-readable invoice number. */
export async function getInvoice(invoiceNumber: string): Promise<ServiceResult<SaleView>> {
  try {
    if (!isNonEmptyString(invoiceNumber)) {
      return fail(new ValidationError('"invoiceNumber" must be a non-empty string.'));
    }
    const client = await createClient();
    const { sales } = repositories(client);
    const result = await sales.getByInvoice(invoiceNumber);
    return result.error ? fail(result.error) : ok(toSaleView(result.data));
  } catch (error) {
    return fail(toAppError(error));
  }
}

/** The most recent sales across the ledger (newest first). */
export async function getRecentSales(limit = 20): Promise<ServiceResult<SaleListItemView[]>> {
  try {
    const client = await createClient();
    const { sales } = repositories(client);
    const result = await sales.getRecentSales(limit);
    return result.error ? fail(result.error) : ok(result.data.map(toSaleListItemView));
  } catch (error) {
    return fail(toAppError(error));
  }
}

/** Every sale made by one customer, with line items and product names. */
export async function getCustomerSales(
  customerId: string,
): Promise<ServiceResult<CustomerSaleView[]>> {
  try {
    requireUuid(customerId, 'customerId');
    const client = await createClient();
    const { sales } = repositories(client);
    const result = await sales.getCustomerSales(customerId);
    return result.error ? fail(result.error) : ok(result.data.map(toCustomerSaleView));
  } catch (error) {
    return fail(toAppError(error));
  }
}

/** Every sale line that contains one product, newest first. */
export async function getProductSales(
  productId: string,
): Promise<ServiceResult<ProductSaleView[]>> {
  try {
    requireUuid(productId, 'productId');
    const client = await createClient();
    const { sales } = repositories(client);
    const result = await sales.getProductSales(productId);
    return result.error ? fail(result.error) : ok(result.data.map(toProductSaleView));
  } catch (error) {
    return fail(toAppError(error));
  }
}

/** Best-selling products by revenue across non-cancelled sales. */
export async function getTopSellingProducts(
  limit = 10,
): Promise<ServiceResult<TopSellingProductView[]>> {
  try {
    const client = await createClient();
    const { sales } = repositories(client);
    const result = await sales.getTopSellingProducts(limit);
    return result.error
      ? fail(result.error)
      : ok(result.data.map(toTopSellingProductView));
  } catch (error) {
    return fail(toAppError(error));
  }
}

/** Top customers by total spend across non-cancelled sales. */
export async function getTopCustomers(
  limit = 10,
): Promise<ServiceResult<TopCustomerView[]>> {
  try {
    const client = await createClient();
    const { sales } = repositories(client);
    const result = await sales.getTopCustomers(limit);
    return result.error ? fail(result.error) : ok(result.data.map(toTopCustomerView));
  } catch (error) {
    return fail(toAppError(error));
  }
}

/** Daily or monthly sales trend series over the trailing window. */
export async function getSalesTrends(
  query: SalesTrendQuery = {},
): Promise<ServiceResult<SalesTrendPointView[]>> {
  try {
    let period: 'day' | 'month' | undefined;
    if (query.period) {
      if (!isOneOf(query.period, SALES_TREND_PERIOD_OPTIONS)) {
        return fail(new ValidationError('Unknown trend period.'));
      }
      period = query.period;
    }
    const days = clamp(Number(query.days ?? '') || (period === 'month' ? 6 : 14), 1, 90, 14);

    const client = await createClient();
    const { sales } = repositories(client);
    const result = await sales.getSalesTrends({ period, days });
    return result.error ? fail(result.error) : ok(result.data.map(toSalesTrendPointView));
  } catch (error) {
    return fail(toAppError(error));
  }
}

/**
 * Creates a sale end to end: validates the request, customer, products and
 * stock, then writes the header, line items, stock deduction, SALE movements,
 * INCOME finance entry and customer credit balance. Any failure rolls the
 * whole sale back and returns a typed `ServiceResult` error.
 */
export async function createSale(
  input: CreateSaleFormInput,
): Promise<ServiceResult<SaleView>> {
  try {
    if (!isNonEmptyString(input.invoiceNumber)) {
      return fail(new ValidationError('An invoice number is required.'));
    }
    if (!isOneOf(input.paymentMethod, PAYMENT_METHOD_OPTIONS)) {
      return fail(new ValidationError('Invalid payment method.'));
    }
    if (!isNonNegativeNumber(input.amountPaid)) {
      return fail(new ValidationError('"amountPaid" must be a non-negative number.'));
    }
    if (input.discountAmount !== undefined && !isNonNegativeNumber(input.discountAmount)) {
      return fail(new ValidationError('"discountAmount" must be a non-negative number.'));
    }
    if (input.customerId && !isUuid(input.customerId)) {
      return fail(new ValidationError('Invalid customer id.'));
    }
    if (input.soldByStaffId && !isUuid(input.soldByStaffId)) {
      return fail(new ValidationError('Invalid staff id.'));
    }
    if (input.dueDate && !isDateString(input.dueDate)) {
      return fail(new ValidationError('"dueDate" must be a valid date.'));
    }
    if (!Array.isArray(input.items) || input.items.length === 0) {
      return fail(new ValidationError('A sale must include at least one item.'));
    }
    for (const item of input.items) {
      if (!isUuid(item.productId)) {
        return fail(new ValidationError('Invalid product id on a sale item.'));
      }
      if (!isNonEmptyString(item.unitName)) {
        return fail(new ValidationError('"unitName" is required on every sale item.'));
      }
      if (!isPositiveNumber(item.quantity)) {
        return fail(new ValidationError('"quantity" must be a positive number.'));
      }
      if (!isNonNegativeNumber(item.unitPrice)) {
        return fail(new ValidationError('"unitPrice" must be a non-negative number.'));
      }
    }

    const client = await createClient();
    const { sales, workflow } = repositories(client);
    const result = await workflow.createSale({
      invoice_number: input.invoiceNumber.trim(),
      customer_id: input.customerId || null,
      payment_method: input.paymentMethod,
      amount_paid: input.amountPaid,
      discount_amount: input.discountAmount ?? 0,
      due_date: input.dueDate || null,
      sold_by_staff_id: input.soldByStaffId || null,
      notes: input.notes?.trim() || null,
      items: input.items.map((item) => ({
        product_id: item.productId,
        unit_name: item.unitName,
        quantity: item.quantity,
        unit_price: item.unitPrice,
      })),
    });
    if (result.error) {
      return fail(result.error);
    }
    const detail = await sales.getById(result.data.id);
    return detail.error ? fail(detail.error) : ok(toSaleView(detail.data));
  } catch (error) {
    return fail(toAppError(error));
  }
}

/**
 * Cancels a sale by reversing the creation workflow in the opposite order
 * (customer balance, finance entry, RETURN movements, stock restoration, then
 * the CANCELLED status). The original rows are never deleted — they stay as
 * the audit trail.
 */
export async function cancelSale(
  id: string,
  cancelledByStaffId?: string | null,
): Promise<ServiceResult<SaleView>> {
  try {
    requireUuid(id, 'id');
    if (cancelledByStaffId && !isUuid(cancelledByStaffId)) {
      return fail(new ValidationError('Invalid staff id.'));
    }
    const client = await createClient();
    const { sales, workflow } = repositories(client);
    const result = await workflow.cancelSale(id, cancelledByStaffId || null);
    if (result.error) {
      return fail(result.error);
    }
    const detail = await sales.getById(id);
    return detail.error ? fail(detail.error) : ok(toSaleView(detail.data));
  } catch (error) {
    return fail(toAppError(error));
  }
}
