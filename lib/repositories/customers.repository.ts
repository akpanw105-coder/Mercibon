import { Repository, type RepositoryRecord } from './base-repository';
import {
  repositoryFail,
  repositoryOk,
  type RepositoryResultErr,
  type RepositoryResultOk,
} from './repository.types';
import { NotFoundError, SupabaseServiceError } from '@/lib/errors/app-error';

/**
 * Customers & debtors repository (Phase 16 — Customers & Debtors).
 *
 * Queries the `customers` table through the typed Supabase client. Purchase
 * history aggregates (order count, total spend, last purchase date) and the
 * account status are computed from the joined `sales` rows, preserving the
 * real customer ↔ sale relationship: once the Sales module records invoices,
 * they appear here automatically. Deletes are soft (`is_active = false`)
 * because customers are referenced by `sales.customer_id`.
 */

export type CustomerType = 'WALK_IN' | 'RETAIL' | 'WHOLESALE' | 'CREDIT';

export type CustomerPaymentPreference =
  | 'CASH'
  | 'BANK_TRANSFER'
  | 'POS_CARD'
  | 'STORE_CREDIT';

export type CustomerStatus = 'Active' | 'Credit Flagged' | 'Overdue Debt' | 'Inactive';

export interface CustomerRecord extends RepositoryRecord {
  readonly name: string;
  readonly phone: string | null;
  readonly address: string | null;
  readonly credit_limit: number;
  readonly current_credit_balance: number;
  readonly is_active: boolean;
  readonly business_name: string | null;
  readonly email: string | null;
  readonly customer_type: CustomerType;
  readonly preferred_payment_method: CustomerPaymentPreference | null;
  readonly notes: string | null;
  readonly created_at: string;
  readonly updated_at: string;
}

export type CreateCustomerInput = Omit<
  CustomerRecord,
  'id' | 'created_at' | 'updated_at' | 'is_active' | 'current_credit_balance'
> & {
  readonly is_active?: boolean;
  readonly current_credit_balance?: number;
};

export type UpdateCustomerInput = Partial<
  Omit<CustomerRecord, 'id' | 'created_at' | 'updated_at'>
>;

/** Flat sales columns aggregated per customer for the list/dashboard views. */
export interface CustomerSalesAggRow {
  readonly customer_id: string;
  readonly invoice_number: string;
  readonly created_at: string;
  readonly net_amount: number;
  readonly amount_paid: number;
  readonly balance_due: number;
  readonly status: string;
  readonly payment_method: string;
  readonly due_date: string | null;
}

/** A sale with its line items (used by the customer profile). */
export interface CustomerSaleItemRow {
  readonly product_id: string;
  readonly unit_name: string;
  readonly quantity: number;
  readonly unit_price: number;
  readonly subtotal: number;
  readonly products: { readonly id: string; readonly name: string } | null;
}

export interface CustomerSaleRow {
  readonly id: string;
  readonly invoice_number: string;
  readonly created_at: string;
  readonly due_date: string | null;
  readonly total_amount: number;
  readonly discount_amount: number;
  readonly net_amount: number;
  readonly amount_paid: number;
  readonly balance_due: number;
  readonly payment_method: string;
  readonly status: string;
  readonly sale_items: CustomerSaleItemRow[];
}

/** A customer row enriched with computed aggregates and account status. */
export interface CustomerSearchRow extends CustomerRecord {
  readonly sales: CustomerSalesAggRow[];
  readonly totalPurchasesCount: number;
  readonly totalSpentAmount: number;
  readonly lastPurchaseDate: string | null;
  readonly status: CustomerStatus;
}

export interface CustomerSearchParams {
  readonly page: number;
  readonly pageSize: number;
  readonly search?: string;
  readonly customerType?: CustomerType | '';
  readonly status?: CustomerStatus | '';
  readonly sortBy?: 'name-asc' | 'spent-desc' | 'debt-desc' | 'recent';
}

export interface CustomerSearchResult {
  readonly items: CustomerSearchRow[];
  readonly total: number;
}

export interface CustomerSummaryStats {
  readonly totalCustomers: number;
  readonly activeCustomers: number;
  readonly creditCustomersCount: number;
  readonly totalCreditGranted: number;
  readonly totalOutstandingReceivables: number;
  readonly overdueDebtorsCount: number;
  readonly overdueTotalAmount: number;
  readonly newThisMonth: number;
}

function escapeLike(value: string): string {
  return value.replace(/[%_\\]/g, (match) => `\\${match}`);
}

function toNumber(value: unknown): number {
  const parsed = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

function isBeforeToday(isoDate: string | null): boolean {
  if (!isoDate) {
    return false;
  }
  const today = new Date();
  const todayIso = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(
    today.getDate(),
  ).padStart(2, '0')}`;
  return isoDate < todayIso;
}

/** Credit sale still carrying an unpaid balance past its due date. */
function isOverdueSale(sale: Pick<CustomerSalesAggRow, 'status' | 'balance_due' | 'due_date'>): boolean {
  if (sale.status !== 'FULL_CREDIT' && sale.status !== 'PARTIAL_CREDIT') {
    return false;
  }
  if (toNumber(sale.balance_due) <= 0) {
    return false;
  }
  return isBeforeToday(sale.due_date);
}

/**
 * Classifies a customer's account status from their credit posture and open
 * credit sales. Mirrors the mock data's thresholds: sales past their due date
 * are Overdue Debt; otherwise the credit-balance utilisation (>=85% Overdue,
 * >=50% Credit Flagged) drives the badge.
 */
export function classifyCustomerStatus(
  customer: Pick<CustomerRecord, 'is_active' | 'credit_limit' | 'current_credit_balance'>,
  sales: readonly Pick<CustomerSalesAggRow, 'status' | 'balance_due' | 'due_date'>[],
): CustomerStatus {
  if (!customer.is_active) {
    return 'Inactive';
  }
  if (sales.some(isOverdueSale)) {
    return 'Overdue Debt';
  }
  const limit = toNumber(customer.credit_limit);
  const balance = toNumber(customer.current_credit_balance);
  if (limit > 0 && balance >= limit * 0.85) {
    return 'Overdue Debt';
  }
  if (limit > 0 && balance >= limit * 0.5) {
    return 'Credit Flagged';
  }
  return 'Active';
}

function buildAggregates(customer: CustomerRecord, sales: CustomerSalesAggRow[]): CustomerSearchRow {
  const totalSpentAmount = sales.reduce((sum, sale) => sum + toNumber(sale.net_amount), 0);
  const sorted = [...sales].sort(
    (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
  );
  return {
    ...customer,
    sales,
    totalPurchasesCount: sales.length,
    totalSpentAmount,
    lastPurchaseDate: sorted.length > 0 ? sorted[0].created_at : null,
    status: classifyCustomerStatus(customer, sales),
  };
}

function sortCustomers(
  a: CustomerSearchRow,
  b: CustomerSearchRow,
  sortBy: CustomerSearchParams['sortBy'],
): number {
  switch (sortBy) {
    case 'spent-desc':
      return b.totalSpentAmount - a.totalSpentAmount;
    case 'debt-desc':
      return b.current_credit_balance - a.current_credit_balance;
    case 'recent':
      return (
        new Date(b.lastPurchaseDate ?? 0).getTime() -
        new Date(a.lastPurchaseDate ?? 0).getTime()
      );
    default:
      return a.name.localeCompare(b.name);
  }
}

export class CustomerRepository extends Repository<
  CustomerRecord,
  CreateCustomerInput,
  UpdateCustomerInput
> {
  protected readonly tableName = 'customers';

  /** Loads every active customer plus their aggregated sales. */
  private async loadActiveRows(): Promise<RepositoryResultOk<CustomerSearchRow[]> | RepositoryResultErr> {
    const { data: customers, error: customerError } = await this.supabase
      .from('customers')
      .select('*')
      .eq('is_active', true)
      .returns<CustomerRecord[]>();

    if (customerError) {
      return repositoryFail(
        new SupabaseServiceError('Failed to load customers.', { cause: customerError }),
      );
    }

    const records = customers ?? [];
    if (records.length === 0) {
      return repositoryOk([]);
    }

    const ids = records.map((record) => record.id);
    const { data: saleRows, error: saleError } = await this.supabase
      .from('sales')
      .select(
        'customer_id, invoice_number, created_at, net_amount, amount_paid, balance_due, status, payment_method, due_date',
      )
      .in('customer_id', ids)
      .returns<CustomerSalesAggRow[]>();

    if (saleError) {
      return repositoryFail(
        new SupabaseServiceError('Failed to load customer purchase history.', { cause: saleError }),
      );
    }

    const grouped = new Map<string, CustomerSalesAggRow[]>();
    for (const sale of saleRows ?? []) {
      if (!sale.customer_id) {
        continue;
      }
      const bucket = grouped.get(sale.customer_id) ?? [];
      bucket.push(sale);
      grouped.set(sale.customer_id, bucket);
    }

    return repositoryOk(
      records.map((customer) => buildAggregates(customer, grouped.get(customer.id) ?? [])),
    );
  }

  getAll(): Promise<RepositoryResultOk<CustomerSearchRow[]> | RepositoryResultErr> {
    return this.search({ page: 1, pageSize: 1000 }).then((result) =>
      result.error ? result : repositoryOk(result.data.items),
    );
  }

  async getById(id: string): Promise<RepositoryResultOk<CustomerSearchRow> | RepositoryResultErr> {
    const { data, error } = await this.supabase
      .from('customers')
      .select('*')
      .eq('id', id)
      .maybeSingle()
      .returns<CustomerRecord | null>();

    if (error) {
      return repositoryFail(new SupabaseServiceError('Failed to load the customer.', { cause: error }));
    }
    if (!data) {
      return repositoryFail(new NotFoundError('Customer not found.'));
    }

    const { data: saleRows, error: saleError } = await this.supabase
      .from('sales')
      .select(
        'customer_id, invoice_number, created_at, net_amount, amount_paid, balance_due, status, payment_method, due_date',
      )
      .eq('customer_id', id)
      .returns<CustomerSalesAggRow[]>();

    if (saleError) {
      return repositoryFail(
        new SupabaseServiceError('Failed to load customer purchase history.', { cause: saleError }),
      );
    }

    return repositoryOk(buildAggregates(data, saleRows ?? []));
  }

  /** Full customer profile including sale line items with product names. */
  async getCustomerDetail(
    id: string,
  ): Promise<RepositoryResultOk<CustomerSearchRow & { salesDetail: CustomerSaleRow[] }> | RepositoryResultErr> {
    const base = await this.getById(id);
    if (base.error) {
      return base;
    }

    const { data: saleRows, error: saleError } = await this.supabase
      .from('sales')
      .select(
        'id, invoice_number, created_at, due_date, total_amount, discount_amount, net_amount, amount_paid, balance_due, payment_method, status, sale_items(product_id, unit_name, quantity, unit_price, subtotal, products(id, name))',
      )
      .eq('customer_id', id)
      .order('created_at', { ascending: false })
      .returns<CustomerSaleRow[]>();

    if (saleError) {
      return repositoryFail(
        new SupabaseServiceError('Failed to load customer purchase history.', { cause: saleError }),
      );
    }

    return repositoryOk({
      ...base.data,
      sales: base.data.sales,
      salesDetail: saleRows ?? [],
    });
  }

  /**
   * Filters, sorts and paginates the active customer directory.
   *
   * Search and customer-type filters are applied in SQL; account-status
   * filtering, sorting and pagination are applied in JavaScript because the
   * status is derived from per-customer credit/sales arithmetic that PostgREST
   * filter values cannot express. This is correct and consistent for
   * directory-sized datasets.
   */
  async search(params: CustomerSearchParams): Promise<RepositoryResultOk<CustomerSearchResult> | RepositoryResultErr> {
    const { page, pageSize } = params;

    let query = this.supabase.from('customers').select('*').eq('is_active', true);

    const term = params.search?.trim();
    if (term) {
      const escaped = escapeLike(term);
      query = query.or(
        `name.ilike.%${escaped}%,phone.ilike.%${escaped}%,email.ilike.%${escaped}%,business_name.ilike.%${escaped}%`,
      );
    }

    if (params.customerType) {
      query = query.eq('customer_type', params.customerType);
    }

    const { data: customers, error } = await query.returns<CustomerRecord[]>();
    if (error) {
      return repositoryFail(new SupabaseServiceError('Failed to load customers.', { cause: error }));
    }

    const records = customers ?? [];
    let rows: CustomerSearchRow[] = [];

    if (records.length > 0) {
      const ids = records.map((record) => record.id);
      const { data: saleRows, error: saleError } = await this.supabase
        .from('sales')
        .select(
          'customer_id, invoice_number, created_at, net_amount, amount_paid, balance_due, status, payment_method, due_date',
        )
        .in('customer_id', ids)
        .returns<CustomerSalesAggRow[]>();

      if (saleError) {
        return repositoryFail(
          new SupabaseServiceError('Failed to load customer purchase history.', { cause: saleError }),
        );
      }

      const grouped = new Map<string, CustomerSalesAggRow[]>();
      for (const sale of saleRows ?? []) {
        if (!sale.customer_id) {
          continue;
        }
        const bucket = grouped.get(sale.customer_id) ?? [];
        bucket.push(sale);
        grouped.set(sale.customer_id, bucket);
      }

      rows = records.map((customer) => buildAggregates(customer, grouped.get(customer.id) ?? []));
    }

    const items = rows
      .filter((row) => !params.status || row.status === params.status)
      .sort((a, b) => sortCustomers(a, b, params.sortBy));

    const from = Math.max(0, (page - 1) * pageSize);
    const to = from + pageSize;

    return repositoryOk({
      items: items.slice(from, to),
      total: items.length,
    });
  }

  /** Dashboard-style aggregates over the active customer base. */
  async getSummaryStats(): Promise<RepositoryResultOk<CustomerSummaryStats> | RepositoryResultErr> {
    const rows = await this.loadActiveRows();
    if (rows.error) {
      return rows;
    }

    const customers = rows.data;
    const monthPrefix = new Date().toISOString().slice(0, 7);
    const creditCustomers = customers.filter((customer) => customer.credit_limit > 0);
    const overdueCustomers = customers.filter((customer) => customer.status === 'Overdue Debt');

    return repositoryOk({
      totalCustomers: customers.length,
      activeCustomers: customers.filter((customer) => customer.is_active).length,
      creditCustomersCount: creditCustomers.length,
      totalCreditGranted: creditCustomers.reduce((sum, customer) => sum + customer.credit_limit, 0),
      totalOutstandingReceivables: customers.reduce(
        (sum, customer) => sum + customer.current_credit_balance,
        0,
      ),
      overdueDebtorsCount: overdueCustomers.length,
      overdueTotalAmount: overdueCustomers.reduce(
        (sum, customer) => sum + customer.current_credit_balance,
        0,
      ),
      newThisMonth: customers.filter((customer) => customer.created_at.startsWith(monthPrefix))
        .length,
    });
  }

  async create(input: CreateCustomerInput): Promise<RepositoryResultOk<CustomerRecord> | RepositoryResultErr> {
    const { data, error } = await this.supabase
      .from('customers')
      .insert({
        name: input.name,
        phone: input.phone ?? null,
        address: input.address ?? null,
        credit_limit: input.credit_limit,
        current_credit_balance: input.current_credit_balance ?? 0,
        is_active: input.is_active ?? true,
        business_name: input.business_name ?? null,
        email: input.email ?? null,
        customer_type: input.customer_type,
        preferred_payment_method: input.preferred_payment_method ?? null,
        notes: input.notes ?? null,
      })
      .select('*')
      .single()
      .returns<CustomerRecord | null>();

    if (error) {
      return repositoryFail(new SupabaseServiceError('Failed to create the customer.', { cause: error }));
    }
    if (!data) {
      return repositoryFail(new SupabaseServiceError('Failed to create the customer.'));
    }
    return repositoryOk(data);
  }

  async update(id: string, changes: UpdateCustomerInput): Promise<RepositoryResultOk<CustomerRecord> | RepositoryResultErr> {
    const { data, error } = await this.supabase
      .from('customers')
      .update({
        name: changes.name,
        phone: changes.phone ?? null,
        address: changes.address ?? null,
        credit_limit: changes.credit_limit,
        current_credit_balance: changes.current_credit_balance,
        is_active: changes.is_active,
        business_name: changes.business_name ?? null,
        email: changes.email ?? null,
        customer_type: changes.customer_type,
        preferred_payment_method: changes.preferred_payment_method ?? null,
        notes: changes.notes ?? null,
      })
      .eq('id', id)
      .select('*')
      .single()
      .returns<CustomerRecord | null>();

    if (error) {
      return repositoryFail(new SupabaseServiceError('Failed to update the customer.', { cause: error }));
    }
    if (!data) {
      return repositoryFail(new NotFoundError('Customer not found.'));
    }
    return repositoryOk(data);
  }

  /** Soft delete: marks the customer inactive so historic sales keep their FK. */
  async delete(id: string): Promise<RepositoryResultOk<void> | RepositoryResultErr> {
    const { error } = await this.supabase
      .from('customers')
      .update({ is_active: false })
      .eq('id', id);

    if (error) {
      return repositoryFail(new SupabaseServiceError('Failed to delete the customer.', { cause: error }));
    }
    return repositoryOk(undefined);
  }

  /**
   * Records a debt payment against a customer's credit balance.
   * Validates the customer exists and clamps the balance to zero. The receipt
   * itself is not persisted (the Sales/Finance ledger will own receipts in a
   * later phase); the reduced balance is immediately visible across the module.
   */
  async recordDebtPayment(
    customerId: string,
    amount: number,
  ): Promise<RepositoryResultOk<CustomerRecord> | RepositoryResultErr> {
    const current = await this.getById(customerId);
    if (current.error) {
      return current;
    }

    const newBalance = Math.max(0, current.data.current_credit_balance - amount);

    const { data, error } = await this.supabase
      .from('customers')
      .update({ current_credit_balance: newBalance })
      .eq('id', customerId)
      .select('*')
      .single()
      .returns<CustomerRecord | null>();

    if (error) {
      return repositoryFail(new SupabaseServiceError('Failed to record the debt payment.', { cause: error }));
    }
    if (!data) {
      return repositoryFail(new NotFoundError('Customer not found.'));
    }
    return repositoryOk(data);
  }
}
