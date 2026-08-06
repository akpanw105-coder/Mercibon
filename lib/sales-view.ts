import type {
  CustomerBriefRow,
  CustomerSaleItemRow,
  CustomerSaleRow,
  PaymentMethod,
  ProductSaleRow,
  SaleDetailRow,
  SaleItemRow,
  SaleStatus,
  SaleWithCustomerRow,
  SalesListItem,
  SalesSummaryStats,
  SalesTrendPoint,
  TopCustomerRow,
  TopSellingProductRow,
} from '@/lib/repositories';
import { formatDate, formatDateTime } from '@/lib/utils/dates';

/**
 * Client-safe display views for the Sales module.
 *
 * The typed repositories are server-only, so the server actions map raw rows
 * into these plain, serializable shapes. Sales pages and components import the
 * types (and helpers) from here without pulling server code into the browser
 * bundle. Field names follow the camelCase conventions the existing UI already
 * renders.
 */

export type SaleStatusView = SaleStatus;

export type PaymentMethodView = PaymentMethod;

export type SaleCustomerTypeView = 'Walk-in' | 'Wholesale' | 'Credit Customer' | 'Retail';

export type SalesSortOption = 'recent' | 'amount-desc' | 'customer-asc' | 'invoice-asc';

export interface SaleItemView {
  readonly id: string;
  readonly productId: string;
  readonly productName: string;
  readonly sku: string;
  readonly unit: string;
  readonly quantity: number;
  readonly unitPrice: number;
  readonly lineTotal: number;
}

export interface SaleView {
  readonly id: string;
  readonly invoiceNumber: string;
  readonly customerId: string | null;
  readonly customerName: string;
  readonly customerPhone: string | null;
  readonly customerType: SaleCustomerTypeView;
  readonly status: SaleStatusView;
  readonly statusLabel: string;
  readonly paymentMethod: PaymentMethodView;
  readonly paymentMethodLabel: string;
  readonly items: SaleItemView[];
  readonly subtotal: number;
  readonly discountAmount: number;
  readonly netAmount: number;
  readonly amountPaid: number;
  readonly balanceDue: number;
  readonly changeDue: number;
  readonly dueDate: string;
  readonly soldByStaffId: string | null;
  readonly notes: string | null;
  readonly createdAt: string;
  readonly dateLabel: string;
}

export interface SaleListItemView {
  readonly id: string;
  readonly invoiceNumber: string;
  readonly customerId: string | null;
  readonly customerName: string;
  readonly customerPhone: string | null;
  readonly customerType: SaleCustomerTypeView;
  readonly status: SaleStatusView;
  readonly statusLabel: string;
  readonly paymentMethod: PaymentMethodView;
  readonly paymentMethodLabel: string;
  readonly netAmount: number;
  readonly amountPaid: number;
  readonly balanceDue: number;
  readonly itemCount: number;
  readonly units: number;
  readonly createdAt: string;
  readonly dateLabel: string;
}

export interface SalesSummaryView {
  readonly totalSales: number;
  readonly totalTransactions: number;
  readonly averageSaleValue: number;
  readonly todaySalesTotal: number;
  readonly todayTransactionsCount: number;
  readonly cashSalesTotal: number;
  readonly bankTransferSalesTotal: number;
  readonly posCardSalesTotal: number;
  readonly creditSalesTotal: number;
  readonly outstandingReceivables: number;
  readonly monthlySalesTotal: number;
}

export interface ProductSaleView {
  readonly id: string;
  readonly saleId: string;
  readonly invoiceNumber: string;
  readonly status: SaleStatusView;
  readonly statusLabel: string;
  readonly saleDate: string;
  readonly dateLabel: string;
  readonly unit: string;
  readonly quantity: number;
  readonly unitPrice: number;
  readonly lineTotal: number;
}

export interface TopSellingProductView {
  readonly productId: string;
  readonly productName: string;
  readonly sku: string;
  readonly category: string | null;
  readonly baseUnit: string;
  readonly unitsSold: number;
  readonly salesCount: number;
  readonly totalRevenue: number;
}

export interface TopCustomerView {
  readonly customerId: string;
  readonly customerName: string;
  readonly phone: string | null;
  readonly customerType: SaleCustomerTypeView;
  readonly salesCount: number;
  readonly totalSpent: number;
  readonly outstandingBalance: number;
}

export interface SalesTrendPointView {
  readonly key: string;
  readonly label: string;
  readonly salesCount: number;
  readonly totalAmount: number;
}

export interface CustomerSaleItemView {
  readonly productId: string;
  readonly productName: string;
  readonly unit: string;
  readonly quantity: number;
  readonly unitPrice: number;
  readonly lineTotal: number;
}

/** One sale on a customer profile, with its line items and payment posture. */
export interface CustomerSaleView {
  readonly id: string;
  readonly invoiceNumber: string;
  readonly status: SaleStatusView;
  readonly statusLabel: string;
  readonly paymentMethod: PaymentMethodView;
  readonly paymentMethodLabel: string;
  readonly totalAmount: number;
  readonly discountAmount: number;
  readonly netAmount: number;
  readonly amountPaid: number;
  readonly balanceDue: number;
  readonly dueDate: string;
  readonly createdAt: string;
  readonly dateLabel: string;
  readonly items: CustomerSaleItemView[];
}

export const SALE_STATUS_OPTIONS: readonly SaleStatusView[] = [
  'COMPLETED',
  'PARTIAL_CREDIT',
  'FULL_CREDIT',
  'CANCELLED',
] as const;

export const PAYMENT_METHOD_OPTIONS: readonly PaymentMethodView[] = [
  'CASH',
  'BANK_TRANSFER',
  'CREDIT',
  'SPLIT',
] as const;

export const SALES_SORT_OPTIONS: readonly SalesSortOption[] = [
  'recent',
  'amount-desc',
  'customer-asc',
  'invoice-asc',
] as const;

export const SALES_TREND_PERIOD_OPTIONS: readonly ('day' | 'month')[] = ['day', 'month'] as const;

/** Maps a stored sale-status code onto the UI badge label. */
export function toSaleStatusLabel(status: SaleStatusView): string {
  switch (status) {
    case 'COMPLETED':
      return 'Completed';
    case 'PARTIAL_CREDIT':
      return 'Partial Credit';
    case 'FULL_CREDIT':
      return 'Full Credit';
    case 'CANCELLED':
      return 'Cancelled';
    default:
      return 'Completed';
  }
}

/** Maps a stored payment-method code onto the UI label. */
export function toPaymentMethodLabel(method: PaymentMethodView): string {
  switch (method) {
    case 'CASH':
      return 'Cash';
    case 'BANK_TRANSFER':
      return 'Bank Transfer';
    case 'CREDIT':
      return 'Credit';
    case 'SPLIT':
      return 'Split';
    default:
      return 'Cash';
  }
}

/** Maps a stored customer-type code onto the UI label. */
export function toCustomerTypeLabel(customer: CustomerBriefRow | null): SaleCustomerTypeView {
  switch (customer?.customer_type) {
    case 'WALK_IN':
      return 'Walk-in';
    case 'WHOLESALE':
      return 'Wholesale';
    case 'CREDIT':
      return 'Credit Customer';
    case 'RETAIL':
      return 'Retail';
    default:
      return 'Walk-in';
  }
}

function toNumber(value: unknown): number {
  const parsed = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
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

function toDisplayDateTime(value: string, fallback = '—'): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return fallback;
  }
  return formatDateTime(date);
}

/** Fallback name for a sale without a linked customer record. */
function toCustomerName(customer: CustomerBriefRow | null): string {
  return customer?.business_name || customer?.name || 'Walk-in Customer';
}

function toItemView(item: SaleItemRow): SaleItemView {
  return {
    id: item.id,
    productId: item.product_id,
    productName: item.products?.name ?? 'Unknown product',
    sku: item.products?.code ?? '',
    unit: item.unit_name,
    quantity: toNumber(item.quantity),
    unitPrice: toNumber(item.unit_price),
    lineTotal: toNumber(item.subtotal),
  };
}

/** Maps a full sale row (with customer and items) into the detail view. */
export function toSaleView(row: SaleDetailRow): SaleView {
  const netAmount = toNumber(row.net_amount);
  const amountPaid = toNumber(row.amount_paid);
  return {
    id: row.id,
    invoiceNumber: row.invoice_number,
    customerId: row.customer_id ?? null,
    customerName: toCustomerName(row.customers),
    customerPhone: row.customers?.phone ?? null,
    customerType: toCustomerTypeLabel(row.customers),
    status: row.status,
    statusLabel: toSaleStatusLabel(row.status),
    paymentMethod: row.payment_method,
    paymentMethodLabel: toPaymentMethodLabel(row.payment_method),
    items: (row.sale_items ?? []).map(toItemView),
    subtotal: toNumber(row.total_amount),
    discountAmount: toNumber(row.discount_amount),
    netAmount,
    amountPaid,
    balanceDue: toNumber(row.balance_due),
    changeDue: Math.max(0, amountPaid - netAmount),
    dueDate: toDisplayDate(row.due_date),
    soldByStaffId: row.sold_by_staff_id ?? null,
    notes: row.notes ?? null,
    createdAt: row.created_at,
    dateLabel: toDisplayDateTime(row.created_at),
  };
}

/** Maps a sale list row into the compact table/card view. */
export function toSaleListItemView(
  row: SaleWithCustomerRow & Partial<Pick<SalesListItem, 'itemCount' | 'units'>>,
): SaleListItemView {
  return {
    id: row.id,
    invoiceNumber: row.invoice_number,
    customerId: row.customer_id ?? null,
    customerName: toCustomerName(row.customers),
    customerPhone: row.customers?.phone ?? null,
    customerType: toCustomerTypeLabel(row.customers),
    status: row.status,
    statusLabel: toSaleStatusLabel(row.status),
    paymentMethod: row.payment_method,
    paymentMethodLabel: toPaymentMethodLabel(row.payment_method),
    netAmount: toNumber(row.net_amount),
    amountPaid: toNumber(row.amount_paid),
    balanceDue: toNumber(row.balance_due),
    itemCount: row.itemCount ?? 0,
    units: toNumber(row.units ?? 0),
    createdAt: row.created_at,
    dateLabel: toDisplayDateTime(row.created_at),
  };
}

/** Maps the repository's summary stats into the dashboard card values. */
export function toSalesSummaryView(stats: SalesSummaryStats): SalesSummaryView {
  return { ...stats };
}

/** Maps a product sales ledger row into the product-performance view. */
export function toProductSaleView(row: ProductSaleRow): ProductSaleView {
  return {
    id: row.id,
    saleId: row.sale_id,
    invoiceNumber: row.invoice_number,
    status: row.sale_status,
    statusLabel: toSaleStatusLabel(row.sale_status),
    saleDate: row.sale_date,
    dateLabel: toDisplayDateTime(row.sale_date),
    unit: row.unit_name,
    quantity: toNumber(row.quantity),
    unitPrice: toNumber(row.unit_price),
    lineTotal: toNumber(row.line_total),
  };
}

/** Maps an aggregated product-performance row into the dashboard view. */
export function toTopSellingProductView(row: TopSellingProductRow): TopSellingProductView {
  return {
    productId: row.product_id,
    productName: row.productName,
    sku: row.sku,
    category: row.category ?? null,
    baseUnit: row.baseUnit,
    unitsSold: toNumber(row.unitsSold),
    salesCount: row.salesCount,
    totalRevenue: toNumber(row.totalRevenue),
  };
}

/** Maps an aggregated customer-performance row into the dashboard view. */
export function toTopCustomerView(row: TopCustomerRow): TopCustomerView {
  return {
    customerId: row.customer_id,
    customerName: row.customerName,
    phone: row.phone ?? null,
    customerType: toCustomerTypeLabel({
      id: row.customer_id,
      name: row.customerName,
      phone: row.phone ?? null,
      customer_type:
        row.customerType === 'WALK_IN'
          ? 'WALK_IN'
          : row.customerType === 'WHOLESALE'
            ? 'WHOLESALE'
            : row.customerType === 'CREDIT'
              ? 'CREDIT'
              : 'RETAIL',
      business_name: null,
    }),
    salesCount: row.salesCount,
    totalSpent: row.totalSpent,
    outstandingBalance: row.outstandingBalance,
  };
}

/** Maps a repository trend bucket into the chart-friendly view. */
export function toSalesTrendPointView(row: SalesTrendPoint): SalesTrendPointView {
  return { ...row };
}

function toCustomerSaleItemView(item: CustomerSaleItemRow): CustomerSaleItemView {
  return {
    productId: item.product_id,
    productName: item.products?.name ?? 'Unknown product',
    unit: item.unit_name,
    quantity: toNumber(item.quantity),
    unitPrice: toNumber(item.unit_price),
    lineTotal: toNumber(item.subtotal),
  };
}

/** Maps a customer-profile sale row into its client-safe view. */
export function toCustomerSaleView(row: CustomerSaleRow): CustomerSaleView {
  const status = row.status as SaleStatusView;
  const paymentMethod = row.payment_method as PaymentMethodView;
  return {
    id: row.id,
    invoiceNumber: row.invoice_number,
    status,
    statusLabel: toSaleStatusLabel(status),
    paymentMethod,
    paymentMethodLabel: toPaymentMethodLabel(paymentMethod),
    totalAmount: toNumber(row.total_amount),
    discountAmount: toNumber(row.discount_amount),
    netAmount: toNumber(row.net_amount),
    amountPaid: toNumber(row.amount_paid),
    balanceDue: toNumber(row.balance_due),
    dueDate: toDisplayDate(row.due_date),
    createdAt: row.created_at,
    dateLabel: toDisplayDateTime(row.created_at),
    items: (row.sale_items ?? []).map(toCustomerSaleItemView),
  };
}
