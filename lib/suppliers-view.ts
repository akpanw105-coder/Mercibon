import type {
  SupplierPurchaseRow,
  SupplierSearchRow,
  SupplierStatus,
  SupplierSummaryStats,
} from '@/lib/repositories';
import { formatDate } from '@/lib/utils/dates';

/**
 * Client-safe display views for the Suppliers module.
 *
 * The typed repositories are server-only, so the server actions map raw rows
 * into these plain, serializable shapes. Supplier pages and components import
 * the types (and helpers) from here without pulling server code into the
 * browser bundle. Field names match the shapes the existing UI already renders.
 */

export type SupplierPaymentTermsView =
  | '14 Days Net'
  | '30 Days Net'
  | 'Cash on Delivery'
  | 'Advance Deposit';

export type SupplierStatusView = SupplierStatus;

export type SupplierDeliveryStatusView =
  | 'Received & Verified'
  | 'Partial Intake'
  | 'In Transit'
  | 'Cancelled';

export interface SupplierBankDetailsView {
  readonly bankName: string | null;
  readonly accountName: string | null;
  readonly accountNumber: string | null;
}

export interface SupplierDeliveryView {
  readonly deliveryNoteNo: string;
  readonly poNumber: string;
  readonly date: string;
  readonly itemsSummary: string;
  readonly totalAmount: number;
  readonly status: SupplierDeliveryStatusView;
}

export interface SupplierProductView {
  readonly productId: string;
  readonly productName: string;
  readonly category: string;
  readonly suppliedUnit: string;
  readonly wholesaleUnitPrice: number;
  readonly leadTimeDays: number;
}

export interface SupplierTransactionView {
  readonly referenceNo: string;
  readonly date: string;
  readonly type: 'Stock Intake' | 'Payment Sent' | 'Credit Refund' | 'Debit Note';
  readonly amount: number;
  readonly balanceAfter: number;
  readonly method?: string;
  readonly notes?: string;
}

export interface SupplierActivityView {
  readonly id: string;
  readonly title: string;
  readonly description: string;
  readonly date: string;
  readonly type: 'delivery' | 'payment' | 'po_placed' | 'audit';
}

export interface SupplierView {
  readonly id: string;
  readonly companyName: string;
  readonly contactPerson: string | null;
  readonly phone: string | null;
  readonly email: string | null;
  readonly address: string | null;
  readonly categoriesSupplied: string[];
  readonly productsSuppliedCount: number;
  readonly lastDeliveryDate: string;
  readonly totalDeliveredOrdersCount: number;
  readonly totalPurchasedValue: number;
  readonly outstandingPayable: number;
  readonly paymentTerms: SupplierPaymentTermsView;
  readonly status: SupplierStatusView;
  readonly bankDetails: SupplierBankDetailsView;
  readonly notes: string | null;
  readonly suppliedProducts: SupplierProductView[];
  readonly deliveryHistory: SupplierDeliveryView[];
  readonly transactionHistory: SupplierTransactionView[];
  readonly activityTimeline: SupplierActivityView[];
}

/** The subset of a supplier rendered by the card/table directory views. */
export interface SupplierListItem {
  readonly id: string;
  readonly companyName: string;
  readonly contactPerson: string | null;
  readonly phone: string | null;
  readonly email: string | null;
  readonly address: string | null;
  readonly categoriesSupplied: string[];
  readonly lastDeliveryDate: string;
  readonly totalDeliveredOrdersCount: number;
  readonly totalPurchasedValue: number;
  readonly outstandingPayable: number;
  readonly paymentTerms: SupplierPaymentTermsView;
  readonly status: SupplierStatusView;
}

export interface SupplierSummaryStatsView extends SupplierSummaryStats {}

export const SUPPLIER_PAYMENT_TERM_OPTIONS: readonly SupplierPaymentTermsView[] = [
  '14 Days Net',
  '30 Days Net',
  'Cash on Delivery',
  'Advance Deposit',
] as const;

export const SUPPLIER_STATUS_OPTIONS: readonly SupplierStatusView[] = [
  'Active',
  'Pending Delivery',
  'Under Audit',
  'Inactive',
] as const;

/** Maps a stored payment-terms code onto the UI label. */
export function toPaymentTermsView(value: unknown): SupplierPaymentTermsView {
  switch (value) {
    case '14_DAYS_NET':
      return '14 Days Net';
    case 'CASH_ON_DELIVERY':
      return 'Cash on Delivery';
    case 'ADVANCE_DEPOSIT':
      return 'Advance Deposit';
    default:
      return '30 Days Net';
  }
}

/** Maps a purchase status onto the delivery ledger badge label. */
export function toDeliveryStatusView(value: unknown): SupplierDeliveryStatusView {
  switch (value) {
    case 'RECEIVED':
      return 'Received & Verified';
    case 'PENDING':
      return 'In Transit';
    case 'CANCELLED':
      return 'Cancelled';
    default:
      return 'Partial Intake';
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

function buildDelivery(purchase: SupplierPurchaseRow): SupplierDeliveryView {
  const number = purchase.purchase_number;
  return {
    deliveryNoteNo: number,
    poNumber: number,
    date: toDisplayDate(purchase.received_at ?? purchase.created_at),
    itemsSummary: 'Purchase order goods',
    totalAmount: Number(purchase.total_amount) || 0,
    status: toDeliveryStatusView(purchase.status),
  };
}

/**
 * Maps a joined supplier row (with embedded purchase ledger) into the profile
 * view the detail page renders.
 */
export function toSupplierView(
  row: SupplierSearchRow & { purchasesDetail?: SupplierPurchaseRow[] },
): SupplierView {
  const purchasesDetail = row.purchasesDetail ?? [];
  return {
    id: row.id,
    companyName: row.company_name,
    contactPerson: row.contact_person,
    phone: row.phone,
    email: row.email,
    address: row.address,
    categoriesSupplied: row.categories_supplied ?? [],
    productsSuppliedCount: 0,
    lastDeliveryDate: toDisplayDate(row.lastDeliveryDate),
    totalDeliveredOrdersCount: row.totalDeliveredOrdersCount,
    totalPurchasedValue: row.totalPurchasedValue,
    outstandingPayable: row.outstanding_balance,
    paymentTerms: toPaymentTermsView(row.payment_terms),
    status: row.status,
    bankDetails: {
      bankName: row.bank_name,
      accountName: row.account_name,
      accountNumber: row.account_number,
    },
    notes: row.notes,
    suppliedProducts: [],
    deliveryHistory: purchasesDetail.map(buildDelivery),
    transactionHistory: [],
    activityTimeline: [],
  };
}

/** Maps a supplier row into the compact card/table list view. */
export function toSupplierListItem(row: SupplierSearchRow): SupplierListItem {
  return {
    id: row.id,
    companyName: row.company_name,
    contactPerson: row.contact_person,
    phone: row.phone,
    email: row.email,
    address: row.address,
    categoriesSupplied: row.categories_supplied ?? [],
    lastDeliveryDate: toDisplayDate(row.lastDeliveryDate),
    totalDeliveredOrdersCount: row.totalDeliveredOrdersCount,
    totalPurchasedValue: row.totalPurchasedValue,
    outstandingPayable: row.outstanding_balance,
    paymentTerms: toPaymentTermsView(row.payment_terms),
    status: row.status,
  };
}

/** Maps the repository's summary stats into the dashboard card values. */
export function toSupplierSummaryStatsView(
  stats: SupplierSummaryStats,
): SupplierSummaryStatsView {
  return { ...stats };
}
