'use server';

import { PurchaseRepository, type PurchaseItemInput, type UpdatePurchaseItemInput } from '@/lib/repositories';
import {
  DELIVERY_STATUS_OPTIONS,
  PURCHASE_STATUS_OPTIONS,
  toPurchaseListItemView,
  toPurchaseSummaryStatsView,
  toPurchaseView,
  type DeliveryStatusView,
  type PurchaseListItemView,
  type PurchaseStatusView,
  type PurchaseSummaryStatsView,
  type PurchaseView,
} from '@/lib/purchases-view';
import { SUPPLIER_PAYMENT_TERM_OPTIONS, type SupplierPaymentTermsView } from '@/lib/suppliers-view';
import { createClient } from '@/lib/supabase/server';
import { createClient as createAdminClient } from '@/lib/supabase/admin';
import { toPaginatedResult } from '@/lib/utils/pagination';
import type { PaginatedResult } from '@/lib/responses';
import { fail, ok, type ServiceResult } from '@/lib/responses';
import { ValidationError, toAppError } from '@/lib/errors/app-error';
import { isNonNegativeNumber, isNonEmptyString, isOneOf, isPositiveNumber, isUuid } from '@/lib/validators';

/**
 * Server Actions for Phase 17 Module 4B — Purchases.
 *
 * Client pages and forms import these instead of talking to Supabase directly.
 * Input is validated here (never trust the browser) before any database write,
 * and every call returns a `ServiceResult` so the UI can render consistent
 * success/error feedback. All queries go through the repository layer, which
 * respects RLS and never exposes the service-role key.
 */

const PURCHASE_SORT_OPTIONS = ['recent', 'amount-desc', 'number-asc', 'expected-asc'] as const;

const PURCHASE_WAREHOUSE_LOCATIONS = [
  'Calabar Central Depot - Store 1',
  'Calabar Central Depot - Store 2',
  'Calabar Provision Store - Annex A',
  'Aba Branch Distribution Hub',
] as const;

export interface PurchaseItemFormInput {
  readonly id?: string;
  readonly productId: string;
  readonly unitName: string;
  readonly quantityOrdered: number;
  readonly quantityReceived?: number;
  readonly costPrice: number;
  readonly batchNumber?: string;
  readonly expiryDate?: string;
}

export interface PurchaseFormInput {
  readonly purchaseNumber: string;
  readonly supplierId: string;
  readonly orderDate: string;
  readonly expectedDeliveryDate: string;
  readonly paymentTerms: SupplierPaymentTermsView;
  readonly warehouseLocation: string;
  readonly freightCharge: number;
  readonly taxAmount: number;
  readonly notes: string;
  readonly deliveryStatus?: DeliveryStatusView;
  readonly amountPaid?: number;
  readonly items: PurchaseItemFormInput[];
}

export interface ReceiveGoodsFormInput {
  readonly grnNumber?: string;
  readonly receivedByStaffId?: string;
  readonly warehouseLocation?: string;
  readonly notes?: string;
  readonly items: ReadonlyArray<{
    readonly id: string;
    readonly quantityReceived: number;
    readonly batchNumber?: string;
    readonly expiryDate?: string;
  }>;
}

export interface PurchaseListQuery {
  readonly page?: string | number | null;
  readonly pageSize?: string | number | null;
  readonly search?: string;
  readonly status?: string;
  readonly deliveryStatus?: string;
  readonly supplierId?: string;
  readonly sortBy?: string;
}

type ServiceClient = Awaited<ReturnType<typeof createClient>>;

function repositories(client: ServiceClient) {
  return {
    purchases: new PurchaseRepository(client, () => createAdminClient()),
  };
}

function requireUuid(value: string, field: string): void {
  if (!isUuid(value)) {
    throw new ValidationError(`"${field}" is not a valid id.`);
  }
}

function isDateString(value: string): boolean {
  return !Number.isNaN(new Date(value).getTime());
}

function toPaymentTermsCode(
  view: SupplierPaymentTermsView,
): '14_DAYS_NET' | '30_DAYS_NET' | 'CASH_ON_DELIVERY' | 'ADVANCE_DEPOSIT' {
  switch (view) {
    case '14 Days Net':
      return '14_DAYS_NET';
    case 'Cash on Delivery':
      return 'CASH_ON_DELIVERY';
    case 'Advance Deposit':
      return 'ADVANCE_DEPOSIT';
    default:
      return '30_DAYS_NET';
  }
}

function toDeliveryStatusCode(
  view: DeliveryStatusView,
): 'DRAFT' | 'ORDERED' | 'AWAITING_DELIVERY' | 'PARTIALLY_RECEIVED' | 'FULLY_RECEIVED' | 'CANCELLED' {
  switch (view) {
    case 'Draft':
      return 'DRAFT';
    case 'Awaiting Delivery':
      return 'AWAITING_DELIVERY';
    case 'Partially Received':
      return 'PARTIALLY_RECEIVED';
    case 'Fully Received':
      return 'FULLY_RECEIVED';
    case 'Cancelled':
      return 'CANCELLED';
    default:
      return 'ORDERED';
  }
}

function validatePurchaseInput(input: PurchaseFormInput): void {
  if (!isNonEmptyString(input.purchaseNumber) || input.purchaseNumber.trim().length === 0) {
    throw new ValidationError('"purchaseNumber" must be a non-empty string.');
  }
  if (input.purchaseNumber.trim().length > 40) {
    throw new ValidationError('"purchaseNumber" must be 40 characters or fewer.');
  }
  requireUuid(input.supplierId, 'supplierId');

  if (!isDateString(input.orderDate)) {
    throw new ValidationError('"orderDate" must be a valid date.');
  }
  if (input.expectedDeliveryDate && !isDateString(input.expectedDeliveryDate)) {
    throw new ValidationError('"expectedDeliveryDate" must be a valid date.');
  }

  if (!isOneOf(input.paymentTerms, SUPPLIER_PAYMENT_TERM_OPTIONS)) {
    throw new ValidationError('"paymentTerms" must be one of the supported payment terms.');
  }

  if (input.warehouseLocation && input.warehouseLocation.trim().length > 120) {
    throw new ValidationError('"warehouseLocation" must be 120 characters or fewer.');
  }
  if (input.warehouseLocation && !isOneOf(input.warehouseLocation.trim(), PURCHASE_WAREHOUSE_LOCATIONS)) {
    throw new ValidationError('"warehouseLocation" must be one of the registered warehouse locations.');
  }
  if (!isNonNegativeNumber(input.freightCharge)) {
    throw new ValidationError('"freightCharge" must be a non-negative number.');
  }
  if (!isNonNegativeNumber(input.taxAmount)) {
    throw new ValidationError('"taxAmount" must be a non-negative number.');
  }
  if (input.notes && input.notes.trim().length > 2000) {
    throw new ValidationError('"notes" must be 2000 characters or fewer.');
  }
  if (input.deliveryStatus && !isOneOf(input.deliveryStatus, DELIVERY_STATUS_OPTIONS)) {
    throw new ValidationError('"deliveryStatus" must be a supported delivery status.');
  }

  if (!Array.isArray(input.items) || input.items.length === 0) {
    throw new ValidationError('"items" must contain at least one line item.');
  }
  for (const item of input.items) {
    requireUuid(item.productId, 'items.productId');
    if (!isNonEmptyString(item.unitName) || item.unitName.trim().length === 0) {
      throw new ValidationError('Every line item needs a non-empty "unitName".');
    }
    if (item.unitName.trim().length > 60) {
      throw new ValidationError('"unitName" must be 60 characters or fewer.');
    }
    if (!isPositiveNumber(item.quantityOrdered)) {
      throw new ValidationError('"quantityOrdered" must be a positive number.');
    }
    if (!isNonNegativeNumber(item.costPrice)) {
      throw new ValidationError('"costPrice" must be a non-negative number.');
    }
    if (
      item.quantityReceived !== undefined &&
      (!isNonNegativeNumber(item.quantityReceived) ||
        item.quantityReceived > item.quantityOrdered)
    ) {
      throw new ValidationError(
        '"quantityReceived" must be between zero and the ordered quantity.',
      );
    }
    if (item.batchNumber && item.batchNumber.trim().length > 80) {
      throw new ValidationError('"batchNumber" must be 80 characters or fewer.');
    }
    if (item.expiryDate && !isDateString(item.expiryDate)) {
      throw new ValidationError('"expiryDate" must be a valid date.');
    }
  }

  if (input.amountPaid !== undefined) {
    if (!isNonNegativeNumber(input.amountPaid)) {
      throw new ValidationError('"amountPaid" must be a non-negative number.');
    }
    const subtotal = input.items.reduce(
      (sum, item) => sum + item.quantityOrdered * item.costPrice,
      0,
    );
    const total = subtotal + input.freightCharge + input.taxAmount;
    if (input.amountPaid > total) {
      throw new ValidationError('"amountPaid" cannot exceed the total order amount.');
    }
  }
}

function toCreateItemsPayload(input: PurchaseFormInput): PurchaseItemInput[] {
  return input.items.map((item) => ({
    product_id: item.productId,
    unit_name: item.unitName.trim(),
    quantity: item.quantityOrdered,
    unit_cost: item.costPrice,
    batch_number: item.batchNumber?.trim() || null,
    expiry_date: item.expiryDate?.trim() || null,
  }));
}

function toUpdateItemsPayload(input: PurchaseFormInput): UpdatePurchaseItemInput[] {
  return input.items.map((item) => ({
    ...(item.id ? { id: item.id } : {}),
    product_id: item.productId,
    unit_name: item.unitName.trim(),
    quantity: item.quantityOrdered,
    quantity_received: item.quantityReceived ?? 0,
    unit_cost: item.costPrice,
    batch_number: item.batchNumber?.trim() || null,
    expiry_date: item.expiryDate?.trim() || null,
  }));
}

export async function getPurchasesList(
  query: PurchaseListQuery,
): Promise<ServiceResult<PaginatedResult<PurchaseListItemView>>> {
  try {
    const page = Number(query.page ?? '') || 1;
    const pageSize = Math.min(Number(query.pageSize ?? '') || 20, 100);

    let status: PurchaseStatusView | undefined;
    if (query.status) {
      if (!isOneOf(query.status, PURCHASE_STATUS_OPTIONS)) {
        return fail(new ValidationError('Unknown purchase status filter.'));
      }
      status = query.status;
    }

    let deliveryStatus: DeliveryStatusView | undefined;
    if (query.deliveryStatus) {
      if (!isOneOf(query.deliveryStatus, DELIVERY_STATUS_OPTIONS)) {
        return fail(new ValidationError('Unknown delivery status filter.'));
      }
      deliveryStatus = query.deliveryStatus;
    }

    if (query.supplierId && !isUuid(query.supplierId)) {
      return fail(new ValidationError('Unknown supplier filter.'));
    }

    let sortBy: (typeof PURCHASE_SORT_OPTIONS)[number] | undefined;
    if (query.sortBy) {
      if (!isOneOf(query.sortBy, PURCHASE_SORT_OPTIONS)) {
        return fail(new ValidationError('Unknown sort option.'));
      }
      sortBy = query.sortBy;
    }

    const client = await createClient();
    const { purchases } = repositories(client);
    const result = await purchases.search({
      page,
      pageSize,
      search: query.search || undefined,
      status,
      deliveryStatus: deliveryStatus ? toDeliveryStatusCode(deliveryStatus) : undefined,
      supplierId: query.supplierId || undefined,
      sortBy,
    });

    if (result.error) {
      return fail(result.error);
    }
    const items = result.data.items.map(toPurchaseListItemView);
    return ok(toPaginatedResult(items, result.data.total, page, pageSize));
  } catch (error) {
    return fail(toAppError(error));
  }
}

export async function getPurchaseSummaryStats(): Promise<ServiceResult<PurchaseSummaryStatsView>> {
  try {
    const client = await createClient();
    const { purchases } = repositories(client);
    const result = await purchases.getSummaryStats();
    return result.error ? fail(result.error) : ok(toPurchaseSummaryStatsView(result.data));
  } catch (error) {
    return fail(toAppError(error));
  }
}

export async function getPurchaseDetail(id: string): Promise<ServiceResult<PurchaseView>> {
  try {
    requireUuid(id, 'id');
    const client = await createClient();
    const { purchases } = repositories(client);
    const result = await purchases.getById(id);
    return result.error ? fail(result.error) : ok(toPurchaseView(result.data));
  } catch (error) {
    return fail(toAppError(error));
  }
}

export async function createPurchase(input: PurchaseFormInput): Promise<ServiceResult<PurchaseView>> {
  try {
    validatePurchaseInput(input);
    const client = await createClient();
    const { purchases } = repositories(client);
    const result = await purchases.create({
      purchase_number: input.purchaseNumber.trim(),
      supplier_id: input.supplierId,
      order_date: input.orderDate,
      expected_delivery_date: input.expectedDeliveryDate?.trim() || null,
      delivery_status: input.deliveryStatus
        ? toDeliveryStatusCode(input.deliveryStatus)
        : 'ORDERED',
      payment_terms: toPaymentTermsCode(input.paymentTerms),
      warehouse_location: input.warehouseLocation?.trim() || null,
      freight_charge: input.freightCharge,
      tax_amount: input.taxAmount,
      notes: input.notes?.trim() || null,
      amount_paid: input.amountPaid ?? 0,
      items: toCreateItemsPayload(input),
    });
    return result.error ? fail(result.error) : ok(toPurchaseView(result.data));
  } catch (error) {
    return fail(toAppError(error));
  }
}

export async function updatePurchase(
  id: string,
  input: PurchaseFormInput,
): Promise<ServiceResult<PurchaseView>> {
  try {
    requireUuid(id, 'id');
    validatePurchaseInput(input);
    const client = await createClient();
    const { purchases } = repositories(client);
    const result = await purchases.update(id, {
      expected_delivery_date: input.expectedDeliveryDate?.trim() || null,
      payment_terms: toPaymentTermsCode(input.paymentTerms),
      warehouse_location: input.warehouseLocation?.trim() || null,
      freight_charge: input.freightCharge,
      tax_amount: input.taxAmount,
      notes: input.notes?.trim() || null,
      items: toUpdateItemsPayload(input),
    });
    return result.error ? fail(result.error) : ok(toPurchaseView(result.data));
  } catch (error) {
    return fail(toAppError(error));
  }
}

export async function deletePurchase(id: string): Promise<ServiceResult<null>> {
  try {
    requireUuid(id, 'id');
    const client = await createClient();
    const { purchases } = repositories(client);
    const result = await purchases.delete(id);
    return result.error ? fail(result.error) : ok(null);
  } catch (error) {
    return fail(toAppError(error));
  }
}

export async function updatePurchaseStatus(
  id: string,
  status: PurchaseStatusView,
): Promise<ServiceResult<PurchaseView>> {
  try {
    requireUuid(id, 'id');
    if (!isOneOf(status, PURCHASE_STATUS_OPTIONS)) {
      return fail(new ValidationError('Unknown purchase status.'));
    }
    const client = await createClient();
    const { purchases } = repositories(client);
    const result = await purchases.updateStatus(id, status);
    return result.error ? fail(result.error) : ok(toPurchaseView(result.data));
  } catch (error) {
    return fail(toAppError(error));
  }
}

export async function updatePurchaseDeliveryStatus(
  id: string,
  deliveryStatus: DeliveryStatusView,
): Promise<ServiceResult<PurchaseView>> {
  try {
    requireUuid(id, 'id');
    if (!isOneOf(deliveryStatus, DELIVERY_STATUS_OPTIONS)) {
      return fail(new ValidationError('Unknown delivery status.'));
    }
    const client = await createClient();
    const { purchases } = repositories(client);
    const result = await purchases.updateDeliveryStatus(id, toDeliveryStatusCode(deliveryStatus));
    return result.error ? fail(result.error) : ok(toPurchaseView(result.data));
  } catch (error) {
    return fail(toAppError(error));
  }
}

export async function receivePurchaseGoods(
  id: string,
  input: ReceiveGoodsFormInput,
): Promise<ServiceResult<PurchaseView>> {
  try {
    requireUuid(id, 'id');
    if (input.receivedByStaffId && !isUuid(input.receivedByStaffId)) {
      return fail(new ValidationError('"receivedByStaffId" is not a valid id.'));
    }
    if (input.grnNumber && input.grnNumber.trim().length > 40) {
      return fail(new ValidationError('"grnNumber" must be 40 characters or fewer.'));
    }
    if (input.warehouseLocation) {
      const location = input.warehouseLocation.trim();
      if (location.length === 0 || location.length > 120) {
        return fail(new ValidationError('"warehouseLocation" must be 120 characters or fewer.'));
      }
      if (!isOneOf(location, PURCHASE_WAREHOUSE_LOCATIONS)) {
        return fail(new ValidationError('Unknown receiving warehouse location.'));
      }
    }
    if (input.notes && input.notes.trim().length > 2000) {
      return fail(new ValidationError('"notes" must be 2000 characters or fewer.'));
    }
    if (!Array.isArray(input.items) || input.items.length === 0) {
      return fail(new ValidationError('"items" must contain at least one line item.'));
    }
    for (const item of input.items) {
      requireUuid(item.id, 'items.id');
      if (!isNonNegativeNumber(item.quantityReceived)) {
        return fail(
          new ValidationError('"quantityReceived" must be a non-negative number.'),
        );
      }
      if (item.batchNumber && item.batchNumber.trim().length > 80) {
        return fail(new ValidationError('"batchNumber" must be 80 characters or fewer.'));
      }
      if (item.expiryDate && !isDateString(item.expiryDate)) {
        return fail(new ValidationError('"expiryDate" must be a valid date.'));
      }
    }

    const client = await createClient();
    const { purchases } = repositories(client);
    const result = await purchases.receiveGoods(id, {
      grn_number: input.grnNumber?.trim() || undefined,
      received_by_staff_id: input.receivedByStaffId || undefined,
      warehouse_location: input.warehouseLocation?.trim() || undefined,
      notes: input.notes?.trim() || undefined,
      items: input.items.map((item) => ({
        id: item.id,
        quantity_received: item.quantityReceived,
        batch_number: item.batchNumber?.trim() || undefined,
        expiry_date: item.expiryDate?.trim() || undefined,
      })),
    });
    return result.error ? fail(result.error) : ok(toPurchaseView(result.data));
  } catch (error) {
    return fail(toAppError(error));
  }
}
