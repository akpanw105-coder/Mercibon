import { Repository, type RepositoryRecord } from './base-repository';
import {
  repositoryFail,
  repositoryOk,
  type RepositoryResultErr,
  type RepositoryResultOk,
} from './repository.types';
import { NotFoundError, SupabaseServiceError } from '@/lib/errors/app-error';
import type { CustomerSaleItemRow, CustomerSaleRow, CustomerType } from './customers.repository';
import type { Database } from '@/types/database';

/**
 * Sales / POS ledger repository (Module 6A — Sales Backend).
 *
 * A read-only lens over the `sales` and `sale_items` tables through the typed
 * (RLS-aware) Supabase client, joining customer and product details so the UI
 * can render invoices, dashboards and product/customer analytics. Every amount
 * already lives on the sale header (`total_amount`, `discount_amount`,
 * `net_amount`, `amount_paid`, `balance_due`) and every line on `sale_items`;
 * the immutable per-product audit trail lives in `inventory_movements`
 * (`type: 'SALE'`, written by Module 6C). This module never calls `create` /
 * `update` / `delete` — stock deductions, finance entries, customer-balance
 * updates and movement rows are all deferred to Module 6C, so those methods
 * stay `NotImplementedError` on the base class.
 */

export type SaleStatus = Database['public']['Enums']['sale_status'];

export type PaymentMethod = Database['public']['Enums']['payment_method'];

export interface SaleRecord extends RepositoryRecord {
  readonly invoice_number: string;
  readonly customer_id: string | null;
  readonly total_amount: number;
  readonly discount_amount: number;
  readonly net_amount: number;
  readonly amount_paid: number;
  readonly balance_due: number;
  readonly payment_method: PaymentMethod;
  readonly status: SaleStatus;
  readonly due_date: string | null;
  readonly sold_by_staff_id: string | null;
  readonly notes: string | null;
  readonly created_at: string;
  readonly updated_at: string;
}

export type CreateSalesInput = Omit<SaleRecord, 'id'>;
export type UpdateSalesInput = Partial<SaleRecord>;

/** Customer columns embedded in sale rows for the invoice/dashboard views. */
export interface CustomerBriefRow {
  readonly id: string;
  readonly name: string;
  readonly phone: string | null;
  readonly customer_type: CustomerType;
  readonly business_name: string | null;
}

/** A sale line item enriched with the joined product's name/code/unit. */
export interface SaleItemRow {
  readonly id: string;
  readonly sale_id: string;
  readonly product_id: string;
  readonly unit_name: string;
  readonly quantity: number;
  readonly unit_price: number;
  readonly subtotal: number;
  readonly created_at: string;
  readonly products: {
    readonly id: string;
    readonly name: string;
    readonly code: string;
    readonly base_unit: string;
  } | null;
}

/** A sale row enriched with its customer (no line items). */
export interface SaleWithCustomerRow extends SaleRecord {
  readonly customers: CustomerBriefRow | null;
}

/** A sale row enriched with its customer and full line items. */
export interface SaleDetailRow extends SaleRecord {
  readonly customers: CustomerBriefRow | null;
  readonly sale_items: SaleItemRow[];
}

/** A sale row with computed list aggregates (line count and units sold). */
export interface SalesListItem extends SaleWithCustomerRow {
  readonly itemCount: number;
  readonly units: number;
}

export interface SalesSearchParams {
  readonly page: number;
  readonly pageSize: number;
  readonly search?: string;
  readonly status?: SaleStatus | '';
  readonly paymentMethod?: PaymentMethod | '';
  readonly customerId?: string;
  readonly fromDate?: string;
  readonly toDate?: string;
  readonly sortBy?: 'recent' | 'amount-desc' | 'customer-asc' | 'invoice-asc';
}

export interface SalesSearchResult {
  readonly items: SalesListItem[];
  readonly total: number;
}

/** Dashboard-style aggregate statistics over the sales ledger. */
export interface SalesSummaryStats {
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

/** One `sale_items` line that contains a given product, with its sale context. */
export interface ProductSaleRow {
  readonly id: string;
  readonly sale_id: string;
  readonly invoice_number: string;
  readonly sale_status: SaleStatus;
  readonly sale_date: string;
  readonly unit_name: string;
  readonly quantity: number;
  readonly unit_price: number;
  readonly line_total: number;
}

/** Aggregated product performance across the sales ledger. */
export interface TopSellingProductRow {
  readonly product_id: string;
  readonly productName: string;
  readonly sku: string;
  readonly category: string | null;
  readonly baseUnit: string;
  readonly unitsSold: number;
  readonly salesCount: number;
  readonly totalRevenue: number;
}

/** Mutable accumulator used while building `TopSellingProductRow` values. */
interface TopSellingProductAcc {
  readonly product_id: string;
  readonly productName: string;
  readonly sku: string;
  readonly category: string | null;
  readonly baseUnit: string;
  unitsSold: number;
  salesCount: number;
  totalRevenue: number;
}

/** Aggregated customer performance across the sales ledger. */
export interface TopCustomerRow {
  readonly customer_id: string;
  readonly customerName: string;
  readonly phone: string | null;
  readonly customerType: CustomerType;
  readonly salesCount: number;
  readonly totalSpent: number;
  readonly outstandingBalance: number;
}

/** Mutable accumulator used while building `TopCustomerRow` values. */
interface TopCustomerAcc {
  readonly customer_id: string;
  readonly customerName: string;
  readonly phone: string | null;
  readonly customerType: CustomerType;
  salesCount: number;
  totalSpent: number;
  outstandingBalance: number;
}

export type SalesTrendPeriod = 'day' | 'month';

export interface SalesTrendQuery {
  readonly period?: SalesTrendPeriod;
  readonly days?: number;
}

/** One bucket of a sales trend series (daily or monthly). */
export interface SalesTrendPoint {
  readonly key: string;
  readonly label: string;
  readonly salesCount: number;
  readonly totalAmount: number;
}

/** Mutable accumulator used while building `SalesTrendPoint` values. */
interface SalesTrendAcc {
  readonly key: string;
  readonly label: string;
  salesCount: number;
  totalAmount: number;
}

function toNumber(value: unknown): number {
  const parsed = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) {
    return max;
  }
  return Math.min(Math.max(Math.trunc(value), min), max);
}

function escapeLike(value: string): string {
  return value.replace(/[%_\\]/g, (match) => `\\${match}`);
}

function toDateKey(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(
    date.getDate(),
  ).padStart(2, '0')}`;
}

function toMonthKey(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
}

function isActiveSale(status: SaleStatus): boolean {
  return status !== 'CANCELLED';
}

function buildListItem(
  sale: SaleWithCustomerRow,
  items: readonly SaleItemRow[],
): SalesListItem {
  return {
    ...sale,
    itemCount: items.length,
    units: items.reduce((sum, item) => sum + toNumber(item.quantity), 0),
  };
}

function sortSales(
  a: SalesListItem,
  b: SalesListItem,
  sortBy: SalesSearchParams['sortBy'],
): number {
  switch (sortBy) {
    case 'amount-desc':
      return toNumber(b.net_amount) - toNumber(a.net_amount);
    case 'customer-asc':
      return (a.customers?.name ?? '').localeCompare(b.customers?.name ?? '');
    case 'invoice-asc':
      return a.invoice_number.localeCompare(b.invoice_number);
    default:
      return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
  }
}

const CUSTOMER_SELECT = 'customers(id, name, phone, customer_type, business_name)';
const PRODUCT_SELECT = 'products(id, name, code, base_unit)';
const SALE_WITH_CUSTOMER_SELECT = `*, ${CUSTOMER_SELECT}`;

export class SalesRepository extends Repository<
  SaleRecord,
  CreateSalesInput,
  UpdateSalesInput
> {
  protected readonly tableName = 'sales';

  getAll(): Promise<RepositoryResultOk<SalesListItem[]> | RepositoryResultErr> {
    return this.search({ page: 1, pageSize: 1000 }).then((result) =>
      result.error ? result : repositoryOk(result.data.items),
    );
  }

  /** Returns a single sale with its customer and full line items. */
  async getById(id: string): Promise<RepositoryResultOk<SaleDetailRow> | RepositoryResultErr> {
    const { data, error } = await this.supabase
      .from('sales')
      .select(`*, ${CUSTOMER_SELECT}, sale_items(*, ${PRODUCT_SELECT})`)
      .eq('id', id)
      .maybeSingle()
      .returns<SaleDetailRow | null>();

    if (error) {
      return repositoryFail(
        new SupabaseServiceError('Failed to load the sale.', { cause: error }),
      );
    }
    if (!data) {
      return repositoryFail(new NotFoundError('Sale not found.'));
    }
    return repositoryOk(data);
  }

  /** Returns a single sale looked up by its human-readable invoice number. */
  async getByInvoice(
    invoiceNumber: string,
  ): Promise<RepositoryResultOk<SaleDetailRow> | RepositoryResultErr> {
    const { data, error } = await this.supabase
      .from('sales')
      .select(`*, ${CUSTOMER_SELECT}, sale_items(*, ${PRODUCT_SELECT})`)
      .ilike('invoice_number', invoiceNumber.trim())
      .maybeSingle()
      .returns<SaleDetailRow | null>();

    if (error) {
      return repositoryFail(
        new SupabaseServiceError('Failed to load the sale.', { cause: error }),
      );
    }
    if (!data) {
      return repositoryFail(new NotFoundError('Sale not found.'));
    }
    return repositoryOk(data);
  }

  /** Alias of `getById` for callers that prefer the explicit "detail" name. */
  getDetail(id: string): Promise<RepositoryResultOk<SaleDetailRow> | RepositoryResultErr> {
    return this.getById(id);
  }

  /**
   * Filters, sorts and paginates the sales ledger.
   *
   * Status / payment-method / customer / date-range filters are pushed into
   * SQL. Search (which also covers customer and product names), sorting and
   * pagination are applied in JavaScript because the embedded relation columns
   * and line-item aggregates cannot be expressed through simple PostgREST
   * filters. This is correct and consistent for directory-sized datasets.
   */
  async search(
    params: SalesSearchParams,
  ): Promise<RepositoryResultOk<SalesSearchResult> | RepositoryResultErr> {
    const { page, pageSize } = params;

    let query = this.supabase.from('sales').select(SALE_WITH_CUSTOMER_SELECT);

    if (params.status) {
      query = query.eq('status', params.status);
    }
    if (params.paymentMethod) {
      query = query.eq('payment_method', params.paymentMethod);
    }
    if (params.customerId) {
      query = query.eq('customer_id', params.customerId);
    }
    if (params.fromDate) {
      query = query.gte('created_at', params.fromDate);
    }
    if (params.toDate) {
      query = query.lte('created_at', `${params.toDate}T23:59:59.999`);
    }

    const { data: sales, error } = await query.returns<SaleWithCustomerRow[]>();
    if (error) {
      return repositoryFail(
        new SupabaseServiceError('Failed to load sales.', { cause: error }),
      );
    }

    const records = sales ?? [];
    let rows: SalesListItem[] = [];
    const itemNamesBySale = new Map<string, string[]>();

    if (records.length > 0) {
      const ids = records.map((record) => record.id);
      const { data: itemRows, error: itemError } = await this.supabase
        .from('sale_items')
        .select(`sale_id, quantity, ${PRODUCT_SELECT}`)
        .in('sale_id', ids)
        .returns<SaleItemRow[]>();

      if (itemError) {
        return repositoryFail(
          new SupabaseServiceError('Failed to load sale line items.', {
            cause: itemError,
          }),
        );
      }

      const grouped = new Map<string, SaleItemRow[]>();
      for (const item of itemRows ?? []) {
        const bucket = grouped.get(item.sale_id) ?? [];
        bucket.push(item);
        grouped.set(item.sale_id, bucket);

        const names = itemNamesBySale.get(item.sale_id) ?? [];
        if (item.products?.name) {
          names.push(item.products.name);
        }
        itemNamesBySale.set(item.sale_id, names);
      }

      rows = records.map((sale) => buildListItem(sale, grouped.get(sale.id) ?? []));
    }

    const term = params.search?.trim().toLowerCase();
    if (term) {
      const escaped = escapeLike(term);
      rows = rows.filter((row) => {
        if (row.invoice_number.toLowerCase().includes(escaped)) {
          return true;
        }
        if (row.customers?.name.toLowerCase().includes(escaped)) {
          return true;
        }
        if (row.customers?.business_name?.toLowerCase().includes(escaped)) {
          return true;
        }
        return (itemNamesBySale.get(row.id) ?? []).some((name) =>
          name.toLowerCase().includes(escaped),
        );
      });
    }

    const items = [...rows].sort((a, b) => sortSales(a, b, params.sortBy));

    const from = Math.max(0, (page - 1) * pageSize);
    const to = from + pageSize;

    return repositoryOk({
      items: items.slice(from, to),
      total: items.length,
    });
  }

  /** Dashboard-style aggregates over the (non-cancelled) sales ledger. */
  async getSummaryStats(): Promise<RepositoryResultOk<SalesSummaryStats> | RepositoryResultErr> {
    const { data: sales, error } = await this.supabase
      .from('sales')
      .select(
        'status, payment_method, net_amount, amount_paid, balance_due, created_at',
      )
      .returns<SaleRecord[]>();

    if (error) {
      return repositoryFail(
        new SupabaseServiceError('Failed to load sales statistics.', { cause: error }),
      );
    }

    const records = (sales ?? []).filter((sale) => isActiveSale(sale.status));
    const todayIso = toDateKey(new Date());
    const monthPrefix = todayIso.slice(0, 7);

    const todaySales = records.filter((sale) => sale.created_at.startsWith(todayIso));
    const todayTotal = todaySales.reduce((sum, sale) => sum + toNumber(sale.net_amount), 0);
    const totalSales = records.reduce((sum, sale) => sum + toNumber(sale.net_amount), 0);

    const byMethod = (method: PaymentMethod) =>
      records
        .filter((sale) => sale.payment_method === method)
        .reduce((sum, sale) => sum + toNumber(sale.net_amount), 0);

    return repositoryOk({
      totalSales,
      totalTransactions: records.length,
      averageSaleValue: records.length > 0 ? totalSales / records.length : 0,
      todaySalesTotal: todayTotal,
      todayTransactionsCount: todaySales.length,
      cashSalesTotal: byMethod('CASH'),
      bankTransferSalesTotal: byMethod('BANK_TRANSFER'),
      posCardSalesTotal: byMethod('SPLIT') + byMethod('BANK_TRANSFER'),
      creditSalesTotal: records
        .filter((sale) => toNumber(sale.balance_due) > 0)
        .reduce((sum, sale) => sum + toNumber(sale.balance_due), 0),
      outstandingReceivables: records.reduce(
        (sum, sale) => sum + Math.max(0, toNumber(sale.balance_due)),
        0,
      ),
      monthlySalesTotal: records
        .filter((sale) => sale.created_at.startsWith(monthPrefix))
        .reduce((sum, sale) => sum + toNumber(sale.net_amount), 0),
    });
  }

  /** The most recent sales across the ledger (newest first). */
  async getRecentSales(limit = 20): Promise<RepositoryResultOk<SaleWithCustomerRow[]> | RepositoryResultErr> {
    const { data, error } = await this.supabase
      .from('sales')
      .select(SALE_WITH_CUSTOMER_SELECT)
      .order('created_at', { ascending: false })
      .limit(clamp(limit, 1, 500))
      .returns<SaleWithCustomerRow[]>();

    if (error) {
      return repositoryFail(
        new SupabaseServiceError('Failed to load recent sales.', { cause: error }),
      );
    }
    return repositoryOk(data ?? []);
  }

  /** Every sale made by one customer, with line items and product names. */
  async getCustomerSales(
    customerId: string,
  ): Promise<RepositoryResultOk<CustomerSaleRow[]> | RepositoryResultErr> {
    const { data, error } = await this.supabase
      .from('sales')
      .select(
        'id, invoice_number, created_at, due_date, total_amount, discount_amount, net_amount, amount_paid, balance_due, payment_method, status, sale_items(product_id, unit_name, quantity, unit_price, subtotal, products(id, name))',
      )
      .eq('customer_id', customerId)
      .order('created_at', { ascending: false })
      .returns<CustomerSaleRow[]>();

    if (error) {
      return repositoryFail(
        new SupabaseServiceError('Failed to load customer sales.', { cause: error }),
      );
    }
    return repositoryOk(data ?? []);
  }

  /** Every sale line that contains one product, newest first. */
  async getProductSales(
    productId: string,
  ): Promise<RepositoryResultOk<ProductSaleRow[]> | RepositoryResultErr> {
    const { data, error } = await this.supabase
      .from('sale_items')
      .select(
        'id, sale_id, unit_name, quantity, unit_price, subtotal, created_at, sales(invoice_number, status)',
      )
      .eq('product_id', productId)
      .order('created_at', { ascending: false })
      .returns<
        Array<{
          readonly id: string;
          readonly sale_id: string;
          readonly unit_name: string;
          readonly quantity: number;
          readonly unit_price: number;
          readonly subtotal: number;
          readonly created_at: string;
          readonly sales: { readonly invoice_number: string; readonly status: SaleStatus } | null;
        }>
      >();

    if (error) {
      return repositoryFail(
        new SupabaseServiceError('Failed to load product sales.', { cause: error }),
      );
    }

    const rows = (data ?? []).map((row) => ({
      id: row.id,
      sale_id: row.sale_id,
      invoice_number: row.sales?.invoice_number ?? '',
      sale_status: row.sales?.status ?? 'CANCELLED',
      sale_date: row.created_at,
      unit_name: row.unit_name,
      quantity: toNumber(row.quantity),
      unit_price: toNumber(row.unit_price),
      line_total: toNumber(row.subtotal),
    }));

    return repositoryOk(rows);
  }

  /**
   * Best-selling products by revenue across non-cancelled sales. Line items
   * reference the sale header so cancelled invoices can be excluded.
   */
  async getTopSellingProducts(
    limit = 10,
  ): Promise<RepositoryResultOk<TopSellingProductRow[]> | RepositoryResultErr> {
    const { data, error } = await this.supabase
      .from('sale_items')
      .select(
        'sale_id, quantity, subtotal, products(id, name, code, base_unit, categories(name)), sales(status)',
      )
      .returns<
        Array<{
          readonly sale_id: string;
          readonly quantity: number;
          readonly subtotal: number;
          readonly products: {
            readonly id: string;
            readonly name: string;
            readonly code: string;
            readonly base_unit: string;
            readonly categories: { readonly name: string } | null;
          } | null;
          readonly sales: { readonly status: SaleStatus } | null;
        }>
      >();

    if (error) {
      return repositoryFail(
        new SupabaseServiceError('Failed to load top-selling products.', {
          cause: error,
        }),
      );
    }

    const totals = new Map<string, TopSellingProductAcc>();
    for (const row of data ?? []) {
      if (!row.sales || !isActiveSale(row.sales.status) || !row.products) {
        continue;
      }
      const existing = totals.get(row.products.id);
      if (existing) {
        existing.unitsSold += toNumber(row.quantity);
        existing.salesCount += 1;
        existing.totalRevenue += toNumber(row.subtotal);
      } else {
        totals.set(row.products.id, {
          product_id: row.products.id,
          productName: row.products.name,
          sku: row.products.code,
          category: row.products.categories?.name ?? null,
          baseUnit: row.products.base_unit,
          unitsSold: toNumber(row.quantity),
          salesCount: 1,
          totalRevenue: toNumber(row.subtotal),
        });
      }
    }

    const rows = [...totals.values()].sort((a, b) => b.totalRevenue - a.totalRevenue);
    return repositoryOk(rows.slice(0, clamp(limit, 1, 100)));
  }

  /** Top customers by total spend across non-cancelled sales. */
  async getTopCustomers(
    limit = 10,
  ): Promise<RepositoryResultOk<TopCustomerRow[]> | RepositoryResultErr> {
    const { data, error } = await this.supabase
      .from('sales')
      .select(
        'customer_id, net_amount, balance_due, status, customers(id, name, phone, customer_type)',
      )
      .returns<
        Array<{
          readonly customer_id: string | null;
          readonly net_amount: number;
          readonly balance_due: number;
          readonly status: SaleStatus;
          readonly customers: {
            readonly id: string;
            readonly name: string;
            readonly phone: string | null;
            readonly customer_type: CustomerType;
          } | null;
        }>
      >();

    if (error) {
      return repositoryFail(
        new SupabaseServiceError('Failed to load top customers.', { cause: error }),
      );
    }

    const totals = new Map<string, TopCustomerAcc>();
    for (const row of data ?? []) {
      if (!isActiveSale(row.status) || !row.customer_id || !row.customers) {
        continue;
      }
      const existing = totals.get(row.customer_id);
      if (existing) {
        existing.salesCount += 1;
        existing.totalSpent += toNumber(row.net_amount);
        existing.outstandingBalance += Math.max(0, toNumber(row.balance_due));
      } else {
        totals.set(row.customer_id, {
          customer_id: row.customer_id,
          customerName: row.customers.name,
          phone: row.customers.phone ?? null,
          customerType: row.customers.customer_type,
          salesCount: 1,
          totalSpent: toNumber(row.net_amount),
          outstandingBalance: Math.max(0, toNumber(row.balance_due)),
        });
      }
    }

    const rows = [...totals.values()].sort((a, b) => b.totalSpent - a.totalSpent);
    return repositoryOk(rows.slice(0, clamp(limit, 1, 100)));
  }

  /**
   * Builds a daily or monthly sales trend series over the trailing window.
   * Buckets are generated back from today so empty days/months still render as
   * zero-value points; cancelled sales are excluded from every bucket.
   */
  async getSalesTrends(
    params: SalesTrendQuery = {},
  ): Promise<RepositoryResultOk<SalesTrendPoint[]> | RepositoryResultErr> {
    const period: SalesTrendPeriod = params.period === 'month' ? 'month' : 'day';
    const days = clamp(params.days ?? (period === 'month' ? 6 : 14), 1, 90);

    const { data, error } = await this.supabase
      .from('sales')
      .select('created_at, net_amount, status')
      .returns<
        Array<{
          readonly created_at: string;
          readonly net_amount: number;
          readonly status: SaleStatus;
        }>
      >();

    if (error) {
      return repositoryFail(
        new SupabaseServiceError('Failed to load sales trends.', { cause: error }),
      );
    }

    const active = (data ?? []).filter((sale) => isActiveSale(sale.status));

    if (period === 'month') {
      const buckets = new Map<string, SalesTrendAcc>();
      const now = new Date();
      for (let i = days - 1; i >= 0; i -= 1) {
        const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
        const key = toMonthKey(date);
        buckets.set(key, {
          key,
          label: new Date(date.getFullYear(), date.getMonth(), 1).toLocaleDateString('en-GB', {
            month: 'short',
            year: 'numeric',
          }),
          salesCount: 0,
          totalAmount: 0,
        });
      }
      for (const sale of active) {
        const key = toMonthKey(new Date(sale.created_at));
        const bucket = buckets.get(key);
        if (bucket) {
          bucket.salesCount += 1;
          bucket.totalAmount += toNumber(sale.net_amount);
        }
      }
      return repositoryOk([...buckets.values()]);
    }

    const buckets = new Map<string, SalesTrendAcc>();
    for (let i = days - 1; i >= 0; i -= 1) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const key = toDateKey(date);
      buckets.set(key, {
        key,
        label: new Date(date.getFullYear(), date.getMonth(), date.getDate()).toLocaleDateString(
          'en-GB',
          { day: '2-digit', month: 'short' },
        ),
        salesCount: 0,
        totalAmount: 0,
      });
    }
    for (const sale of active) {
      const key = toDateKey(new Date(sale.created_at));
      const bucket = buckets.get(key);
      if (bucket) {
        bucket.salesCount += 1;
        bucket.totalAmount += toNumber(sale.net_amount);
      }
    }
    return repositoryOk([...buckets.values()]);
  }
}
