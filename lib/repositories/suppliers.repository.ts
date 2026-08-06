import { Repository, type RepositoryRecord } from './base-repository';
import {
  repositoryFail,
  repositoryOk,
  type RepositoryResultErr,
  type RepositoryResultOk,
} from './repository.types';
import { NotFoundError, SupabaseServiceError } from '@/lib/errors/app-error';

/**
 * Suppliers & vendors repository (Phase 17 — Suppliers).
 *
 * Queries the `suppliers` table through the typed Supabase client. Purchase
 * history aggregates (total purchased value, delivered order count, last
 * delivery date) are computed from the joined `purchases` rows, preserving the
 * real supplier ↔ purchase relationship: once the Purchases module records
 * orders, they appear here automatically. Deletes are soft (`is_active =
 * false`) because suppliers are referenced by `purchases.supplier_id`.
 *
 * RLS: every query runs through the injected Supabase client, so the existing
 * `suppliers_*` policies apply (OWNER/ADMIN/PROCUREMENT_OFFICER writes,
 * authenticated reads). No service-role key is ever used.
 */

export type SupplierPaymentTerms =
  | '14_DAYS_NET'
  | '30_DAYS_NET'
  | 'CASH_ON_DELIVERY'
  | 'ADVANCE_DEPOSIT';

export type SupplierStatus = 'Active' | 'Pending Delivery' | 'Under Audit' | 'Inactive';

export interface SupplierRecord extends RepositoryRecord {
  readonly company_name: string;
  readonly contact_person: string | null;
  readonly phone: string | null;
  readonly email: string | null;
  readonly address: string | null;
  readonly outstanding_balance: number;
  readonly is_active: boolean;
  readonly categories_supplied: string[] | null;
  readonly payment_terms: SupplierPaymentTerms;
  readonly bank_name: string | null;
  readonly account_name: string | null;
  readonly account_number: string | null;
  readonly notes: string | null;
  readonly created_at: string;
  readonly updated_at: string;
}

export type CreateSupplierInput = Omit<
  SupplierRecord,
  'id' | 'created_at' | 'updated_at' | 'is_active' | 'outstanding_balance'
> & {
  readonly is_active?: boolean;
  readonly outstanding_balance?: number;
};

export type UpdateSupplierInput = Partial<
  Omit<SupplierRecord, 'id' | 'created_at' | 'updated_at'>
>;

/** Flat purchase columns aggregated per supplier for the directory/dashboard. */
export interface SupplierPurchaseAggRow {
  readonly supplier_id: string;
  readonly purchase_number: string;
  readonly status: string;
  readonly total_amount: number;
  readonly amount_paid: number;
  readonly received_at: string | null;
  readonly created_at: string;
}

/** Full purchase row used by the supplier profile's delivery ledger. */
export interface SupplierPurchaseRow {
  readonly id: string;
  readonly purchase_number: string;
  readonly total_amount: number;
  readonly amount_paid: number;
  readonly status: string;
  readonly received_at: string | null;
  readonly created_at: string;
}

/** A supplier row enriched with computed aggregates and account status. */
export interface SupplierSearchRow extends SupplierRecord {
  readonly purchases: SupplierPurchaseAggRow[];
  readonly totalPurchasedValue: number;
  readonly totalDeliveredOrdersCount: number;
  readonly lastDeliveryDate: string | null;
  readonly status: SupplierStatus;
}

export interface SupplierSearchParams {
  readonly page: number;
  readonly pageSize: number;
  readonly search?: string;
  readonly paymentTerms?: SupplierPaymentTerms | '';
  readonly status?: SupplierStatus | '';
  readonly sortBy?: 'name-asc' | 'purchased-desc' | 'payable-desc' | 'recent';
}

export interface SupplierSearchResult {
  readonly items: SupplierSearchRow[];
  readonly total: number;
}

export interface SupplierSummaryStats {
  readonly totalSuppliersCount: number;
  readonly activeSuppliersCount: number;
  readonly totalProductsSupplied: number;
  readonly lastDeliveriesThisWeek: number;
  readonly totalOutstandingPayables: number;
  readonly pendingPurchaseOrdersCount: number;
}

function toNumber(value: unknown): number {
  const parsed = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

function isWithinDays(isoDate: string | null, days: number): boolean {
  if (!isoDate) {
    return false;
  }
  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - days);
  return new Date(isoDate).getTime() >= cutoff.getTime();
}

/**
 * Classifies a supplier's directory status. The UI exposes four badges; the
 * schema only carries an `is_active` flag, so inactive suppliers map to
 * 'Inactive' and everything else to 'Active' ('Pending Delivery' / 'Under
 * Audit' are not representable without extra columns and stay as 'Active').
 */
export function classifySupplierStatus(
  supplier: Pick<SupplierRecord, 'is_active'>,
): SupplierStatus {
  return supplier.is_active ? 'Active' : 'Inactive';
}

function buildAggregates(
  supplier: SupplierRecord,
  purchases: SupplierPurchaseAggRow[],
): SupplierSearchRow {
  const totalPurchasedValue = purchases.reduce(
    (sum, purchase) => sum + toNumber(purchase.total_amount),
    0,
  );
  const delivered = purchases.filter((purchase) => purchase.status === 'RECEIVED');
  const sorted = [...purchases].sort(
    (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
  );
  const mostRecent = sorted[0];
  return {
    ...supplier,
    purchases,
    totalPurchasedValue,
    totalDeliveredOrdersCount: delivered.length,
    lastDeliveryDate: mostRecent
      ? mostRecent.received_at ?? mostRecent.created_at
      : null,
    status: classifySupplierStatus(supplier),
  };
}

function sortSuppliers(
  a: SupplierSearchRow,
  b: SupplierSearchRow,
  sortBy: SupplierSearchParams['sortBy'],
): number {
  switch (sortBy) {
    case 'purchased-desc':
      return b.totalPurchasedValue - a.totalPurchasedValue;
    case 'payable-desc':
      return b.outstanding_balance - a.outstanding_balance;
    case 'recent':
      return (
        new Date(b.lastDeliveryDate ?? 0).getTime() -
        new Date(a.lastDeliveryDate ?? 0).getTime()
      );
    default:
      return a.company_name.localeCompare(b.company_name);
  }
}

export class SupplierRepository extends Repository<
  SupplierRecord,
  CreateSupplierInput,
  UpdateSupplierInput
> {
  protected readonly tableName = 'suppliers';

  /** Loads every active supplier plus their aggregated purchases. */
  private async loadActiveRows(): Promise<
    RepositoryResultOk<SupplierSearchRow[]> | RepositoryResultErr
  > {
    const { data: suppliers, error: supplierError } = await this.supabase
      .from('suppliers')
      .select('*')
      .eq('is_active', true)
      .returns<SupplierRecord[]>();

    if (supplierError) {
      return repositoryFail(
        new SupabaseServiceError('Failed to load suppliers.', { cause: supplierError }),
      );
    }

    const records = suppliers ?? [];
    if (records.length === 0) {
      return repositoryOk([]);
    }

    const ids = records.map((record) => record.id);
    const { data: purchaseRows, error: purchaseError } = await this.supabase
      .from('purchases')
      .select(
        'supplier_id, purchase_number, status, total_amount, amount_paid, received_at, created_at',
      )
      .in('supplier_id', ids)
      .returns<SupplierPurchaseAggRow[]>();

    if (purchaseError) {
      return repositoryFail(
        new SupabaseServiceError('Failed to load supplier purchase history.', {
          cause: purchaseError,
        }),
      );
    }

    const grouped = new Map<string, SupplierPurchaseAggRow[]>();
    for (const purchase of purchaseRows ?? []) {
      const bucket = grouped.get(purchase.supplier_id) ?? [];
      bucket.push(purchase);
      grouped.set(purchase.supplier_id, bucket);
    }

    return repositoryOk(
      records.map((supplier) =>
        buildAggregates(supplier, grouped.get(supplier.id) ?? []),
      ),
    );
  }

  getAll(): Promise<RepositoryResultOk<SupplierSearchRow[]> | RepositoryResultErr> {
    return this.search({ page: 1, pageSize: 1000 }).then((result) =>
      result.error ? result : repositoryOk(result.data.items),
    );
  }

  async getById(
    id: string,
  ): Promise<RepositoryResultOk<SupplierSearchRow> | RepositoryResultErr> {
    const { data, error } = await this.supabase
      .from('suppliers')
      .select('*')
      .eq('id', id)
      .maybeSingle()
      .returns<SupplierRecord | null>();

    if (error) {
      return repositoryFail(
        new SupabaseServiceError('Failed to load the supplier.', { cause: error }),
      );
    }
    if (!data) {
      return repositoryFail(new NotFoundError('Supplier not found.'));
    }

    const { data: purchaseRows, error: purchaseError } = await this.supabase
      .from('purchases')
      .select(
        'supplier_id, purchase_number, status, total_amount, amount_paid, received_at, created_at',
      )
      .eq('supplier_id', id)
      .returns<SupplierPurchaseAggRow[]>();

    if (purchaseError) {
      return repositoryFail(
        new SupabaseServiceError('Failed to load supplier purchase history.', {
          cause: purchaseError,
        }),
      );
    }

    return repositoryOk(buildAggregates(data, purchaseRows ?? []));
  }

  /** Full supplier profile including the purchase (delivery) ledger rows. */
  async getSupplierDetail(
    id: string,
  ): Promise<
    | RepositoryResultOk<SupplierSearchRow & { purchasesDetail: SupplierPurchaseRow[] }>
    | RepositoryResultErr
  > {
    const base = await this.getById(id);
    if (base.error) {
      return base;
    }

    const { data: purchaseRows, error: purchaseError } = await this.supabase
      .from('purchases')
      .select(
        'id, purchase_number, total_amount, amount_paid, status, received_at, created_at',
      )
      .eq('supplier_id', id)
      .order('created_at', { ascending: false })
      .returns<SupplierPurchaseRow[]>();

    if (purchaseError) {
      return repositoryFail(
        new SupabaseServiceError('Failed to load supplier purchase history.', {
          cause: purchaseError,
        }),
      );
    }

    return repositoryOk({
      ...base.data,
      purchases: base.data.purchases,
      purchasesDetail: purchaseRows ?? [],
    });
  }

  /**
   * Filters, sorts and paginates the active supplier directory.
   *
   * The payment-terms filter is pushed into SQL; search (which also covers
   * categories), status, sorting and pagination are applied in JavaScript
   * because category substring matching over a `text[]` column cannot be
   * expressed through PostgREST filters. This is correct and consistent for
   * directory-sized datasets.
   */
  async search(
    params: SupplierSearchParams,
  ): Promise<RepositoryResultOk<SupplierSearchResult> | RepositoryResultErr> {
    const { page, pageSize } = params;

    let query = this.supabase.from('suppliers').select('*').eq('is_active', true);

    if (params.paymentTerms) {
      query = query.eq('payment_terms', params.paymentTerms);
    }

    const { data: suppliers, error } = await query.returns<SupplierRecord[]>();
    if (error) {
      return repositoryFail(new SupabaseServiceError('Failed to load suppliers.', { cause: error }));
    }

    const records = suppliers ?? [];
    let rows: SupplierSearchRow[] = [];

    if (records.length > 0) {
      const ids = records.map((record) => record.id);
      const { data: purchaseRows, error: purchaseError } = await this.supabase
        .from('purchases')
        .select(
          'supplier_id, purchase_number, status, total_amount, amount_paid, received_at, created_at',
        )
        .in('supplier_id', ids)
        .returns<SupplierPurchaseAggRow[]>();

      if (purchaseError) {
        return repositoryFail(
          new SupabaseServiceError('Failed to load supplier purchase history.', {
            cause: purchaseError,
          }),
        );
      }

      const grouped = new Map<string, SupplierPurchaseAggRow[]>();
      for (const purchase of purchaseRows ?? []) {
        const bucket = grouped.get(purchase.supplier_id) ?? [];
        bucket.push(purchase);
        grouped.set(purchase.supplier_id, bucket);
      }

      rows = records.map((supplier) =>
        buildAggregates(supplier, grouped.get(supplier.id) ?? []),
      );
    }

    const term = params.search?.trim().toLowerCase();
    if (term) {
      rows = rows.filter((row) => {
        if (row.company_name.toLowerCase().includes(term)) {
          return true;
        }
        if (row.contact_person?.toLowerCase().includes(term)) {
          return true;
        }
        if (row.phone?.includes(params.search?.trim() ?? '')) {
          return true;
        }
        if (row.email?.toLowerCase().includes(term)) {
          return true;
        }
        return (row.categories_supplied ?? []).some((category) =>
          category.toLowerCase().includes(term),
        );
      });
    }

    const items = rows
      .filter((row) => !params.status || row.status === params.status)
      .sort((a, b) => sortSuppliers(a, b, params.sortBy));

    const from = Math.max(0, (page - 1) * pageSize);
    const to = from + pageSize;

    return repositoryOk({
      items: items.slice(from, to),
      total: items.length,
    });
  }

  /** Dashboard-style aggregates over the active supplier base. */
  async getSummaryStats(): Promise<
    RepositoryResultOk<SupplierSummaryStats> | RepositoryResultErr
  > {
    const rows = await this.loadActiveRows();
    if (rows.error) {
      return rows;
    }

    const suppliers = rows.data;
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);

    const { count, error: purchaseError } = await this.supabase
      .from('purchases')
      .select('*', { count: 'exact', head: true })
      .eq('status', 'PENDING');

    if (purchaseError) {
      return repositoryFail(
        new SupabaseServiceError('Failed to load pending purchase orders.', {
          cause: purchaseError,
        }),
      );
    }

    return repositoryOk({
      totalSuppliersCount: suppliers.length,
      activeSuppliersCount: suppliers.filter((supplier) => supplier.is_active).length,
      totalProductsSupplied: 0,
      lastDeliveriesThisWeek: suppliers.filter((supplier) =>
        isWithinDays(supplier.lastDeliveryDate, 7),
      ).length,
      totalOutstandingPayables: suppliers.reduce(
        (sum, supplier) => sum + supplier.outstanding_balance,
        0,
      ),
      pendingPurchaseOrdersCount: count ?? 0,
    });
  }

  async create(
    input: CreateSupplierInput,
  ): Promise<RepositoryResultOk<SupplierRecord> | RepositoryResultErr> {
    const { data, error } = await this.supabase
      .from('suppliers')
      .insert({
        company_name: input.company_name,
        contact_person: input.contact_person ?? null,
        phone: input.phone ?? null,
        email: input.email ?? null,
        address: input.address ?? null,
        outstanding_balance: input.outstanding_balance ?? 0,
        is_active: input.is_active ?? true,
        categories_supplied: input.categories_supplied ?? [],
        payment_terms: input.payment_terms,
        bank_name: input.bank_name ?? null,
        account_name: input.account_name ?? null,
        account_number: input.account_number ?? null,
        notes: input.notes ?? null,
      })
      .select('*')
      .single()
      .returns<SupplierRecord | null>();

    if (error) {
      return repositoryFail(
        new SupabaseServiceError('Failed to create the supplier.', { cause: error }),
      );
    }
    if (!data) {
      return repositoryFail(new SupabaseServiceError('Failed to create the supplier.'));
    }
    return repositoryOk(data);
  }

  async update(
    id: string,
    changes: UpdateSupplierInput,
  ): Promise<RepositoryResultOk<SupplierRecord> | RepositoryResultErr> {
    const { data, error } = await this.supabase
      .from('suppliers')
      .update({
        company_name: changes.company_name,
        contact_person: changes.contact_person ?? null,
        phone: changes.phone ?? null,
        email: changes.email ?? null,
        address: changes.address ?? null,
        outstanding_balance: changes.outstanding_balance,
        is_active: changes.is_active,
        categories_supplied: changes.categories_supplied ?? [],
        payment_terms: changes.payment_terms,
        bank_name: changes.bank_name ?? null,
        account_name: changes.account_name ?? null,
        account_number: changes.account_number ?? null,
        notes: changes.notes ?? null,
      })
      .eq('id', id)
      .select('*')
      .single()
      .returns<SupplierRecord | null>();

    if (error) {
      return repositoryFail(
        new SupabaseServiceError('Failed to update the supplier.', { cause: error }),
      );
    }
    if (!data) {
      return repositoryFail(new NotFoundError('Supplier not found.'));
    }
    return repositoryOk(data);
  }

  /** Soft delete: marks the supplier inactive so historic purchases keep their FK. */
  async delete(id: string): Promise<RepositoryResultOk<void> | RepositoryResultErr> {
    const { error } = await this.supabase
      .from('suppliers')
      .update({ is_active: false })
      .eq('id', id);

    if (error) {
      return repositoryFail(
        new SupabaseServiceError('Failed to delete the supplier.', { cause: error }),
      );
    }
    return repositoryOk(undefined);
  }
}
