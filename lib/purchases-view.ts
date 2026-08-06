import type {
  PurchaseDetailRow,
  PurchaseItemRow,
  PurchaseListItem,
  PurchaseStatus,
  PurchaseSummaryStats,
} from '@/lib/repositories';
import { toPaymentTermsView, type SupplierPaymentTermsView } from '@/lib/suppliers-view';
import { formatDate } from '@/lib/utils/dates';

/**
 * Client-safe display views for the Purchases module.
 *
 * The typed repositories are server-only, so the server actions map raw rows
 * into these plain, serializable shapes. Purchase pages and components import
 * the types (and helpers) from here without pulling server code into the
 * browser bundle. Field names match the shapes the existing UI already renders.
 */

export type PurchaseStatusView = PurchaseStatus;

export type DeliveryStatusView =
  | 'Draft'
  | 'Ordered'
  | 'Awaiting Delivery'
  | 'Partially Received'
  | 'Fully Received'
  | 'Cancelled';

export interface PurchaseItemView {
  readonly id: string;
  readonly productId: string;
  readonly productName: string;
  readonly sku: string;
  readonly unit: string;
  readonly quantityOrdered: number;
  readonly quantityReceived: number;
  readonly costPrice: number;
  readonly lineTotal: number;
  readonly batchNumber: string | null;
  readonly expiryDate: string;
}

export interface PurchaseView {
  readonly id: string;
  readonly poNumber: string;
  readonly supplierId: string;
  readonly supplierName: string;
  readonly supplierContact: string | null;
  readonly supplierPhone: string | null;
  readonly supplierAddress: string | null;
  readonly orderDate: string;
  readonly expectedDeliveryDate: string;
  readonly actualDeliveryDate: string;
  readonly status: PurchaseStatusView;
  readonly deliveryStatus: DeliveryStatusView;
  readonly items: PurchaseItemView[];
  readonly subtotal: number;
  readonly freightCharge: number;
  readonly taxAmount: number;
  readonly totalAmount: number;
  readonly amountPaid: number;
  readonly outstandingBalance: number;
  readonly paymentTerms: SupplierPaymentTermsView;
  readonly warehouseLocation: string | null;
  readonly notes: string | null;
  readonly grnNumber: string | null;
  readonly grnDate: string;
  readonly receivedByStaffId: string | null;
  readonly createdByStaffId: string | null;
  readonly createdAt: string;
}

export interface PurchaseListItemView {
  readonly id: string;
  readonly poNumber: string;
  readonly supplierId: string;
  readonly supplierName: string;
  readonly orderDate: string;
  readonly expectedDeliveryDate: string;
  readonly status: PurchaseStatusView;
  readonly deliveryStatus: DeliveryStatusView;
  readonly totalAmount: number;
  readonly amountPaid: number;
  readonly outstandingBalance: number;
  readonly itemCount: number;
  readonly orderedUnits: number;
  readonly receivedUnits: number;
  readonly receivedPercent: number;
  readonly paymentTerms: SupplierPaymentTermsView;
  readonly warehouseLocation: string | null;
}

export interface PurchaseSummaryStatsView extends PurchaseSummaryStats {}

export const PURCHASE_STATUS_OPTIONS: readonly PurchaseStatusView[] = [
  'PENDING',
  'RECEIVED',
  'CANCELLED',
] as const;

export const DELIVERY_STATUS_OPTIONS: readonly DeliveryStatusView[] = [
  'Draft',
  'Ordered',
  'Awaiting Delivery',
  'Partially Received',
  'Fully Received',
  'Cancelled',
] as const;

/** Maps a stored delivery-status code onto the UI label. */
export function toDeliveryStatusView(value: unknown): DeliveryStatusView {
  switch (value) {
    case 'DRAFT':
      return 'Draft';
    case 'ORDERED':
      return 'Ordered';
    case 'AWAITING_DELIVERY':
      return 'Awaiting Delivery';
    case 'PARTIALLY_RECEIVED':
      return 'Partially Received';
    case 'FULLY_RECEIVED':
      return 'Fully Received';
    case 'CANCELLED':
      return 'Cancelled';
    default:
      return 'Ordered';
  }
}

function toDisplayDate(value: string | null | undefined, fallback = '—'): string {
  if (!value) {
    return fallback;
  }
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return fallback;
  }
  return formatDate(date);
}

function toNumber(value: unknown): number {
  const parsed = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

function toItemView(item: PurchaseItemRow): PurchaseItemView {
  return {
    id: item.id,
    productId: item.product_id,
    productName: item.products?.name ?? 'Unknown product',
    sku: item.products?.code ?? '',
    unit: item.unit_name,
    quantityOrdered: toNumber(item.quantity),
    quantityReceived: toNumber(item.quantity_received),
    costPrice: toNumber(item.unit_cost),
    lineTotal: toNumber(item.subtotal),
    batchNumber: item.batch_number ?? null,
    expiryDate: toDisplayDate(item.expiry_date),
  };
}

/** Maps a full purchase row (with supplier and items) into the detail view. */
export function toPurchaseView(row: PurchaseDetailRow): PurchaseView {
  const total = toNumber(row.total_amount);
  const paid = toNumber(row.amount_paid);
  return {
    id: row.id,
    poNumber: row.purchase_number,
    supplierId: row.supplier_id,
    supplierName: row.suppliers?.company_name ?? 'Unknown supplier',
    supplierContact: row.suppliers?.contact_person ?? null,
    supplierPhone: row.suppliers?.phone ?? null,
    supplierAddress: row.suppliers?.address ?? null,
    orderDate: toDisplayDate(row.order_date),
    expectedDeliveryDate: toDisplayDate(row.expected_delivery_date),
    actualDeliveryDate: toDisplayDate(row.actual_delivery_date),
    status: row.status,
    deliveryStatus: toDeliveryStatusView(row.delivery_status),
    items: (row.purchase_items ?? []).map(toItemView),
    subtotal: toNumber(row.subtotal),
    freightCharge: toNumber(row.freight_charge),
    taxAmount: toNumber(row.tax_amount),
    totalAmount: total,
    amountPaid: paid,
    outstandingBalance: Math.max(0, total - paid),
    paymentTerms: toPaymentTermsView(row.payment_terms),
    warehouseLocation: row.warehouse_location ?? null,
    notes: row.notes ?? null,
    grnNumber: row.grn_number ?? null,
    grnDate: toDisplayDate(row.grn_date),
    receivedByStaffId: row.received_by_staff_id ?? null,
    createdByStaffId: row.created_by_staff_id ?? null,
    createdAt: row.created_at,
  };
}

/** Maps a purchase list row into the compact table/card view. */
export function toPurchaseListItemView(row: PurchaseListItem): PurchaseListItemView {
  const total = toNumber(row.total_amount);
  const paid = toNumber(row.amount_paid);
  return {
    id: row.id,
    poNumber: row.purchase_number,
    supplierId: row.supplier_id,
    supplierName: row.suppliers?.company_name ?? 'Unknown supplier',
    orderDate: toDisplayDate(row.order_date),
    expectedDeliveryDate: toDisplayDate(row.expected_delivery_date),
    status: row.status,
    deliveryStatus: toDeliveryStatusView(row.delivery_status),
    totalAmount: total,
    amountPaid: paid,
    outstandingBalance: Math.max(0, total - paid),
    itemCount: row.itemCount,
    orderedUnits: toNumber(row.orderedUnits),
    receivedUnits: toNumber(row.receivedUnits),
    receivedPercent: toNumber(row.receivedPercent),
    paymentTerms: toPaymentTermsView(row.payment_terms),
    warehouseLocation: row.warehouse_location ?? null,
  };
}

/** Maps the repository's summary stats into the dashboard card values. */
export function toPurchaseSummaryStatsView(
  stats: PurchaseSummaryStats,
): PurchaseSummaryStatsView {
  return { ...stats };
}
