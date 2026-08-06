import type {
  CustomerSaleRow,
  CustomerSearchRow,
  CustomerStatus,
  CustomerSummaryStats,
} from '@/lib/repositories';
import { formatDate, formatDateTime } from '@/lib/utils/dates';

/**
 * Client-safe display views for the Customers & Debtors module.
 *
 * The typed repositories are server-only, so the server actions map raw rows
 * into these plain, serializable shapes. Customer pages and components import
 * the types (and helpers) from here without pulling server code into the
 * browser bundle. Field names match the shapes the existing UI already renders.
 */

export type CustomerTypeView =
  | 'Walk-in Customer'
  | 'Retail Customer'
  | 'Wholesale Customer'
  | 'Credit Customer';

export type CustomerPaymentMethodView = 'Cash' | 'Bank Transfer' | 'POS Card' | 'Store Credit';

export type CustomerPurchaseStatusView = 'Completed' | 'Credit Pending' | 'Partial' | 'Refunded';

export type ActivityTypeView = 'purchase' | 'payment' | 'credit_adjust' | 'note';

export interface FavoriteProductView {
  readonly productName: string;
  readonly unit: string;
  readonly totalBought: number;
}

export interface CustomerPurchaseView {
  readonly invoiceNo: string;
  readonly date: string;
  readonly itemsSummary: string;
  readonly amount: number;
  readonly status: CustomerPurchaseStatusView;
  readonly paymentMethod: string;
}

export interface CustomerPaymentView {
  readonly receiptNo: string;
  readonly date: string;
  readonly amount: number;
  readonly method: string;
  readonly note: string;
}

export interface CustomerActivityView {
  readonly id: string;
  readonly title: string;
  readonly description: string;
  readonly date: string;
  readonly type: ActivityTypeView;
}

export interface CustomerView {
  readonly id: string;
  readonly name: string;
  readonly businessName: string | null;
  readonly phone: string | null;
  readonly email: string | null;
  readonly address: string | null;
  readonly customerType: CustomerTypeView;
  readonly registrationDate: string;
  readonly lastPurchaseDate: string;
  readonly totalPurchasesCount: number;
  readonly totalSpentAmount: number;
  readonly creditLimit: number;
  readonly outstandingBalance: number;
  readonly status: CustomerStatus;
  readonly preferredPaymentMethod: CustomerPaymentMethodView;
  readonly notes: string | null;
  readonly favoriteProducts: FavoriteProductView[];
  readonly purchasesHistory: CustomerPurchaseView[];
  readonly paymentHistory: CustomerPaymentView[];
  readonly activityTimeline: CustomerActivityView[];
}

/** The subset of a customer rendered by the card/table directory views. */
export interface CustomerListItem {
  readonly id: string;
  readonly name: string;
  readonly businessName: string | null;
  readonly phone: string | null;
  readonly email: string | null;
  readonly address: string | null;
  readonly customerType: CustomerTypeView;
  readonly lastPurchaseDate: string;
  readonly totalPurchasesCount: number;
  readonly totalSpentAmount: number;
  readonly creditLimit: number;
  readonly outstandingBalance: number;
  readonly status: CustomerStatus;
}

export interface CustomerSummaryStatsView extends CustomerSummaryStats {}

export const CUSTOMER_TYPE_OPTIONS: readonly CustomerTypeView[] = [
  'Walk-in Customer',
  'Retail Customer',
  'Wholesale Customer',
  'Credit Customer',
] as const;

export const CUSTOMER_PAYMENT_OPTIONS: readonly CustomerPaymentMethodView[] = [
  'Cash',
  'Bank Transfer',
  'POS Card',
  'Store Credit',
] as const;

export const CUSTOMER_STATUS_OPTIONS: readonly CustomerStatus[] = [
  'Active',
  'Credit Flagged',
  'Overdue Debt',
  'Inactive',
] as const;

/** Maps a stored customer-type code onto the UI label. */
export function toCustomerTypeView(value: unknown): CustomerTypeView {
  switch (value) {
    case 'WALK_IN':
      return 'Walk-in Customer';
    case 'RETAIL':
      return 'Retail Customer';
    case 'WHOLESALE':
      return 'Wholesale Customer';
    case 'CREDIT':
      return 'Credit Customer';
    default:
      return 'Retail Customer';
  }
}

/** Maps a stored payment-preference code onto the UI label. */
export function toPaymentMethodView(value: unknown): CustomerPaymentMethodView {
  switch (value) {
    case 'CASH':
      return 'Cash';
    case 'BANK_TRANSFER':
      return 'Bank Transfer';
    case 'POS_CARD':
      return 'POS Card';
    case 'STORE_CREDIT':
      return 'Store Credit';
    default:
      return 'Cash';
  }
}

/** Maps a sale status onto the ledger badge label shown by the UI. */
export function toPurchaseStatusView(value: unknown): CustomerPurchaseStatusView {
  switch (value) {
    case 'FULL_CREDIT':
      return 'Credit Pending';
    case 'PARTIAL_CREDIT':
      return 'Partial';
    case 'CANCELLED':
      return 'Refunded';
    default:
      return 'Completed';
  }
}

/** Maps a sale payment method onto a display label. */
export function toSalePaymentLabel(value: unknown): string {
  switch (value) {
    case 'BANK_TRANSFER':
      return 'Bank Transfer';
    case 'CREDIT':
      return 'Store Credit';
    case 'SPLIT':
      return 'Split';
    default:
      return 'Cash';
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

function toDisplayDateTime(value: string | null | undefined): string {
  if (!value) {
    return '';
  }
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return '';
  }
  return formatDateTime(date);
}

function buildItemsSummary(sale: CustomerSaleRow): string {
  const lines = (sale.sale_items ?? []).map((item) => {
    const productName = item.products?.name ?? 'Item';
    return `${formatQuantity(item.quantity)} ${productName}`;
  });
  return lines.slice(0, 3).join(', ') + (lines.length > 3 ? ` +${lines.length - 3} more` : '');
}

function formatQuantity(value: number): string {
  if (Number.isInteger(value)) {
    return `${value}x`;
  }
  return `${value}x`;
}

function buildFavoriteProducts(sale: CustomerSaleRow): FavoriteProductView[] {
  const counts = new Map<string, { productName: string; unit: string; totalBought: number }>();
  for (const item of sale.sale_items ?? []) {
    const productName = item.products?.name ?? 'Item';
    const existing = counts.get(productName);
    const quantity = Number(item.quantity) || 0;
    if (existing) {
      existing.totalBought += quantity;
    } else {
      counts.set(productName, { productName, unit: item.unit_name, totalBought: quantity });
    }
  }
  return [...counts.values()]
    .sort((a, b) => b.totalBought - a.totalBought)
    .slice(0, 5);
}

function buildPurchases(sale: CustomerSaleRow): CustomerPurchaseView {
  return {
    invoiceNo: sale.invoice_number,
    date: toDisplayDate(sale.created_at),
    itemsSummary: buildItemsSummary(sale),
    amount: Number(sale.net_amount) || 0,
    status: toPurchaseStatusView(sale.status),
    paymentMethod: toSalePaymentLabel(sale.payment_method),
  };
}

function buildActivity(sale: CustomerSaleRow): CustomerActivityView {
  return {
    id: `sale-${sale.id}`,
    title: `Sale Invoice ${sale.invoice_number}`,
    description: `Invoice of ₦${(Number(sale.net_amount) || 0).toLocaleString()} recorded for this customer.`,
    date: toDisplayDateTime(sale.created_at),
    type: 'purchase',
  };
}

/**
 * Maps a joined customer row (with embedded sale history) into the profile
 * view the detail page renders.
 */
export function toCustomerView(row: CustomerSearchRow & { salesDetail?: CustomerSaleRow[] }): CustomerView {
  const salesDetail = row.salesDetail ?? [];
  const purchasesHistory = salesDetail.map(buildPurchases);
  const favoriteProducts = salesDetail
    .flatMap(buildFavoriteProducts)
    .reduce<FavoriteProductView[]>((acc, product) => {
      const existing = acc.find((item) => item.productName === product.productName);
      if (!existing) {
        return [...acc, { ...product }];
      }
      return acc.map((item) =>
        item.productName === product.productName
          ? { ...item, totalBought: item.totalBought + product.totalBought }
          : item,
      );
    }, []);

  const activityTimeline: CustomerActivityView[] = [
    {
      id: `registered-${row.id}`,
      title: 'Customer Account Created',
      description: 'Profile registered in the customer directory.',
      date: toDisplayDate(row.created_at),
      type: 'note',
    },
    ...salesDetail.map(buildActivity),
  ];

  return {
    id: row.id,
    name: row.name,
    businessName: row.business_name,
    phone: row.phone,
    email: row.email,
    address: row.address,
    customerType: toCustomerTypeView(row.customer_type),
    registrationDate: toDisplayDate(row.created_at),
    lastPurchaseDate: toDisplayDate(row.lastPurchaseDate),
    totalPurchasesCount: row.totalPurchasesCount,
    totalSpentAmount: row.totalSpentAmount,
    creditLimit: row.credit_limit,
    outstandingBalance: row.current_credit_balance,
    status: row.status,
    preferredPaymentMethod: toPaymentMethodView(row.preferred_payment_method),
    notes: row.notes,
    favoriteProducts: favoriteProducts.slice(0, 5),
    purchasesHistory,
    paymentHistory: [],
    activityTimeline,
  };
}

/** Maps a customer row into the compact card/table list view. */
export function toCustomerListItem(row: CustomerSearchRow): CustomerListItem {
  return {
    id: row.id,
    name: row.name,
    businessName: row.business_name,
    phone: row.phone,
    email: row.email,
    address: row.address,
    customerType: toCustomerTypeView(row.customer_type),
    lastPurchaseDate: toDisplayDate(row.lastPurchaseDate),
    totalPurchasesCount: row.totalPurchasesCount,
    totalSpentAmount: row.totalSpentAmount,
    creditLimit: row.credit_limit,
    outstandingBalance: row.current_credit_balance,
    status: row.status,
  };
}

/** Maps the repository's summary stats into the dashboard card values. */
export function toCustomerSummaryStatsView(stats: CustomerSummaryStats): CustomerSummaryStatsView {
  return { ...stats };
}
