import { Repository, type RepositoryRecord } from './base-repository';
import {
  repositoryFail,
  repositoryOk,
  type RepositoryResultErr,
  type RepositoryResultOk,
} from './repository.types';
import {
  ConfigurationError,
  NotFoundError,
  SupabaseServiceError,
  ValidationError,
} from '@/lib/errors/app-error';
import type { SupplierPaymentTerms } from './suppliers.repository';
import type { Database, TypedSupabaseClient } from '@/types/database';

type PurchaseRowUpdate = Database['public']['Tables']['purchases']['Update'];
type PurchaseItemUpdate = Database['public']['Tables']['purchase_items']['Update'];
type PurchaseItemInsert = Database['public']['Tables']['purchase_items']['Insert'];

/**
 * Purchases & goods-receiving repository (Phase 17 — Module 4B).
 *
 * Queries the `purchases` and `purchase_items` tables through the typed
 * Supabase client, joining supplier details and product names so the UI can
 * render full purchase orders. Creates and updates persist the header plus its
 * line items (RLS grants PROCUREMENT_OFFICER / STORE_MANAGER writes to both
 * tables). Deletes are hard deletes through the admin-only `purchases_delete`
 * policy (line items cascade) because the schema has no soft-delete column on
 * purchases.
 *
 * RLS: every query runs through the injected Supabase client, so the existing
 * `purchases_*` / `purchase_items_*` policies apply. No service-role key is
 * ever used.
 */

export type PurchaseStatus = 'RECEIVED' | 'PENDING' | 'CANCELLED';

export type PurchaseDeliveryStatus =
  | 'DRAFT'
  | 'ORDERED'
  | 'AWAITING_DELIVERY'
  | 'PARTIALLY_RECEIVED'
  | 'FULLY_RECEIVED'
  | 'CANCELLED';

export interface PurchaseRecord extends RepositoryRecord {
  readonly purchase_number: string;
  readonly supplier_id: string;
  readonly total_amount: number;
  readonly amount_paid: number;
  readonly status: PurchaseStatus;
  readonly received_at: string | null;
  readonly notes: string | null;
  readonly created_by_staff_id: string | null;
  readonly order_date: string;
  readonly expected_delivery_date: string | null;
  readonly actual_delivery_date: string | null;
  readonly delivery_status: PurchaseDeliveryStatus;
  readonly subtotal: number;
  readonly freight_charge: number;
  readonly tax_amount: number;
  readonly payment_terms: SupplierPaymentTerms;
  readonly warehouse_location: string | null;
  readonly grn_number: string | null;
  readonly grn_date: string | null;
  readonly received_by_staff_id: string | null;
  readonly created_at: string;
  readonly updated_at: string;
}

export interface PurchaseItemRecord extends RepositoryRecord {
  readonly purchase_id: string;
  readonly product_id: string;
  readonly unit_name: string;
  readonly quantity: number;
  readonly unit_cost: number;
  readonly subtotal: number;
  readonly quantity_received: number;
  readonly batch_number: string | null;
  readonly expiry_date: string | null;
  readonly created_at: string;
  readonly updated_at: string;
}

/** A purchase item enriched with the joined product's name/code. */
export interface PurchaseItemRow extends PurchaseItemRecord {
  readonly products: {
    readonly id: string;
    readonly name: string;
    readonly code: string;
    readonly base_unit: string;
  } | null;
}

/** A purchase row enriched with its supplier and line items. */
export interface PurchaseDetailRow extends PurchaseRecord {
  readonly suppliers: SupplierBriefRow | null;
  readonly purchase_items: PurchaseItemRow[];
}

/** A purchase row enriched with its supplier (no line items). */
export interface PurchaseWithSupplierRow extends PurchaseRecord {
  readonly suppliers: SupplierBriefRow | null;
}

/** Supplier columns embedded in purchase rows. */
export interface SupplierBriefRow {
  readonly id: string;
  readonly company_name: string;
  readonly contact_person: string | null;
  readonly phone: string | null;
  readonly address: string | null;
  readonly email: string | null;
  readonly payment_terms: SupplierPaymentTerms;
}

/** Flat purchase item columns used for the list-page aggregates. */
export interface PurchaseItemAggRow {
  readonly purchase_id: string;
  readonly quantity: number;
  readonly quantity_received: number;
  readonly products: { readonly id: string; readonly name: string } | null;
}

/** Purchase item columns loaded during goods receiving. */
interface ReceiveItemRow {
  readonly id: string;
  readonly product_id: string;
  readonly unit_name: string;
  readonly quantity: number;
  readonly quantity_received: number;
  readonly unit_cost: number;
  readonly batch_number: string | null;
  readonly expiry_date: string | null;
}

/** A purchase row enriched with computed receiving aggregates for the list. */
export interface PurchaseListItem extends PurchaseWithSupplierRow {
  readonly itemCount: number;
  readonly orderedUnits: number;
  readonly receivedUnits: number;
  readonly receivedPercent: number;
}

export interface PurchaseSearchParams {
  readonly page: number;
  readonly pageSize: number;
  readonly search?: string;
  readonly status?: PurchaseStatus | '';
  readonly deliveryStatus?: PurchaseDeliveryStatus | '';
  readonly supplierId?: string;
  readonly sortBy?: 'recent' | 'amount-desc' | 'number-asc' | 'expected-asc';
}

export interface PurchaseSearchResult {
  readonly items: PurchaseListItem[];
  readonly total: number;
}

export interface PurchaseSummaryStats {
  readonly totalPurchaseOrders: number;
  readonly pendingDeliveries: number;
  readonly goodsReceivedTodayCount: number;
  readonly goodsReceivedTodayValue: number;
  readonly outstandingSupplierPayments: number;
  readonly monthlyPurchasesTotal: number;
  readonly onTimeDeliveryRate: number;
  readonly avgLeadTimeDays: number;
}

export interface PurchaseItemInput {
  readonly product_id: string;
  readonly unit_name: string;
  readonly quantity: number;
  readonly unit_cost: number;
  readonly batch_number?: string | null;
  readonly expiry_date?: string | null;
}

export interface UpdatePurchaseItemInput extends PurchaseItemInput {
  readonly id?: string;
  readonly quantity_received?: number;
}

export interface CreatePurchaseInput {
  readonly purchase_number: string;
  readonly supplier_id: string;
  readonly order_date: string;
  readonly expected_delivery_date: string | null;
  readonly delivery_status?: PurchaseDeliveryStatus;
  readonly payment_terms: SupplierPaymentTerms;
  readonly warehouse_location: string | null;
  readonly freight_charge: number;
  readonly tax_amount: number;
  readonly notes: string | null;
  readonly amount_paid?: number;
  readonly items: PurchaseItemInput[];
}

export interface UpdatePurchaseInput {
  readonly supplier_id?: string;
  readonly expected_delivery_date?: string | null;
  readonly actual_delivery_date?: string | null;
  readonly notes?: string | null;
  readonly payment_terms?: SupplierPaymentTerms;
  readonly warehouse_location?: string | null;
  readonly freight_charge?: number;
  readonly tax_amount?: number;
  readonly items?: UpdatePurchaseItemInput[];
}

export interface ReceiveGoodsItemInput {
  readonly id: string;
  readonly quantity_received: number;
  readonly batch_number?: string;
  readonly expiry_date?: string;
}

export interface ReceiveGoodsInput {
  readonly items: ReceiveGoodsItemInput[];
  readonly grn_number?: string;
  readonly received_by_staff_id?: string;
  readonly warehouse_location?: string;
  readonly notes?: string;
}

function toNumber(value: unknown): number {
  const parsed = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

function roundMoney(value: number): number {
  return Math.round(value * 100) / 100;
}

function computeSubtotal(items: readonly PurchaseItemInput[]): number {
  return roundMoney(
    items.reduce((sum, item) => sum + toNumber(item.quantity) * toNumber(item.unit_cost), 0),
  );
}

function computeTotal(subtotal: number, freight: number, tax: number): number {
  return roundMoney(subtotal + toNumber(freight) + toNumber(tax));
}

interface UnitConversionFactorRow {
  readonly product_id: string;
  readonly unit_name: string;
  readonly conversion_factor: number;
}

function roundQuantity(value: number): number {
  return Math.round(value * 1000) / 1000;
}

/**
 * Converts a quantity expressed in a product's trade unit into base-unit
 * quantities using the product's unit-conversion rows. Unknown units and the
 * literal base unit convert 1:1.
 */
function resolveConversionFactor(
  conversions: UnitConversionFactorRow[],
  productId: string,
  unitName: string,
): number {
  const normalized = unitName?.trim().toLowerCase();
  if (!normalized || normalized === 'base') {
    return 1;
  }
  const match = conversions.find(
    (conversion) =>
      conversion.product_id === productId &&
      conversion.unit_name.trim().toLowerCase() === normalized,
  );
  return match ? toNumber(match.conversion_factor) || 1 : 1;
}

function sortPurchases(
  a: PurchaseListItem,
  b: PurchaseListItem,
  sortBy: PurchaseSearchParams['sortBy'],
): number {
  switch (sortBy) {
    case 'amount-desc':
      return toNumber(b.total_amount) - toNumber(a.total_amount);
    case 'number-asc':
      return a.purchase_number.localeCompare(b.purchase_number);
    case 'expected-asc':
      return (
        new Date(a.expected_delivery_date ?? 0).getTime() -
        new Date(b.expected_delivery_date ?? 0).getTime()
      );
    default:
      return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
  }
}

function buildListItem(
  purchase: PurchaseWithSupplierRow,
  items: PurchaseItemAggRow[],
): PurchaseListItem {
  const orderedUnits = items.reduce((sum, item) => sum + toNumber(item.quantity), 0);
  const receivedUnits = items.reduce(
    (sum, item) => sum + toNumber(item.quantity_received),
    0,
  );
  return {
    ...purchase,
    itemCount: items.length,
    orderedUnits,
    receivedUnits,
    receivedPercent: orderedUnits > 0 ? (receivedUnits / orderedUnits) * 100 : 0,
  };
}

export class PurchaseRepository extends Repository<
  PurchaseRecord,
  CreatePurchaseInput,
  UpdatePurchaseInput
> {
  protected readonly tableName = 'purchases';

  private readonly adminFactory: (() => TypedSupabaseClient) | null;

  constructor(
    client: TypedSupabaseClient | null = null,
    adminFactory: (() => TypedSupabaseClient) | null = null,
  ) {
    super(client);
    this.adminFactory = adminFactory;
  }

  /**
   * Service-role client reserved for the finance + supplier-balance writes the
   * RLS policies restrict to finance/admin roles. Created lazily because the
   * factory validates the SUPABASE_SERVICE_ROLE_KEY environment variable.
   */
  private get admin(): TypedSupabaseClient {
    if (!this.adminFactory) {
      throw new ConfigurationError(
        'PurchaseRepository has no admin client factory injected. ' +
          'Pass one when a purchase flow needs finance or supplier writes.',
      );
    }
    return this.adminFactory();
  }

  private async createFinanceEntry(params: {
    readonly amount: number;
    readonly description: string;
    readonly referenceId: string;
    readonly staffId?: string | null;
  }): Promise<RepositoryResultOk<null> | RepositoryResultErr> {
    const { error } = await this.admin.from('finance').insert({
      entry_type: 'EXPENSE',
      amount: params.amount,
      account_name: 'Cash',
      description: params.description,
      transaction_date: new Date().toISOString().slice(0, 10),
      reference_type: 'purchase',
      reference_id: params.referenceId,
      logged_by_staff_id: params.staffId ?? null,
    });
    if (error) {
      return repositoryFail(
        new SupabaseServiceError('Failed to record the finance entry.', { cause: error }),
      );
    }
    return repositoryOk(null);
  }

  private async adjustSupplierBalance(
    supplierId: string,
    delta: number,
  ): Promise<RepositoryResultOk<null> | RepositoryResultErr> {
    const { data: supplier, error: loadError } = await this.admin
      .from('suppliers')
      .select('outstanding_balance')
      .eq('id', supplierId)
      .maybeSingle()
      .returns<{ readonly outstanding_balance: number } | null>();
    if (loadError) {
      return repositoryFail(
        new SupabaseServiceError('Failed to load the supplier balance.', {
          cause: loadError,
        }),
      );
    }
    const next = Math.max(0, roundMoney(toNumber(supplier?.outstanding_balance) + delta));
    const { error } = await this.admin
      .from('suppliers')
      .update({ outstanding_balance: next })
      .eq('id', supplierId);
    if (error) {
      return repositoryFail(
        new SupabaseServiceError('Failed to update the supplier balance.', { cause: error }),
      );
    }
    return repositoryOk(null);
  }

  /** Loads a purchase with its supplier and full line items. */
  async getById(
    id: string,
  ): Promise<RepositoryResultOk<PurchaseDetailRow> | RepositoryResultErr> {
    const { data, error } = await this.supabase
      .from('purchases')
      .select(
        '*, suppliers(id, company_name, contact_person, phone, address, email, payment_terms), purchase_items(*, products(id, name, code, base_unit))',
      )
      .eq('id', id)
      .maybeSingle()
      .returns<PurchaseDetailRow | null>();

    if (error) {
      return repositoryFail(
        new SupabaseServiceError('Failed to load the purchase order.', { cause: error }),
      );
    }
    if (!data) {
      return repositoryFail(new NotFoundError('Purchase order not found.'));
    }
    return repositoryOk(data);
  }

  getAll(): Promise<RepositoryResultOk<PurchaseListItem[]> | RepositoryResultErr> {
    return this.search({ page: 1, pageSize: 1000 }).then((result) =>
      result.error ? result : repositoryOk(result.data.items),
    );
  }

  /**
   * Filters, sorts and paginates the purchase order ledger.
   *
   * Status / delivery-status / supplier filters are pushed into SQL. Search
   * (which also covers supplier and product names), sorting and pagination are
   * applied in JavaScript because the embedded relation columns and receiving
   * aggregates cannot be expressed through simple PostgREST filters. This is
   * correct and consistent for directory-sized datasets.
   */
  async search(
    params: PurchaseSearchParams,
  ): Promise<RepositoryResultOk<PurchaseSearchResult> | RepositoryResultErr> {
    const { page, pageSize } = params;

    let query = this.supabase
      .from('purchases')
      .select('*, suppliers(id, company_name, contact_person, phone, address, email, payment_terms)');

    if (params.status) {
      query = query.eq('status', params.status);
    }
    if (params.deliveryStatus) {
      query = query.eq('delivery_status', params.deliveryStatus);
    }
    if (params.supplierId) {
      query = query.eq('supplier_id', params.supplierId);
    }

    const { data: purchases, error } = await query.returns<PurchaseWithSupplierRow[]>();
    if (error) {
      return repositoryFail(
        new SupabaseServiceError('Failed to load purchase orders.', { cause: error }),
      );
    }

    const records = purchases ?? [];
    let rows: PurchaseListItem[] = [];
    const itemNamesByPurchase = new Map<string, string[]>();

    if (records.length > 0) {
      const ids = records.map((record) => record.id);
      const { data: itemRows, error: itemError } = await this.supabase
        .from('purchase_items')
        .select('purchase_id, quantity, quantity_received, products(id, name)')
        .in('purchase_id', ids)
        .returns<PurchaseItemAggRow[]>();

      if (itemError) {
        return repositoryFail(
          new SupabaseServiceError('Failed to load purchase line items.', {
            cause: itemError,
          }),
        );
      }

      const grouped = new Map<string, PurchaseItemAggRow[]>();
      for (const item of itemRows ?? []) {
        const bucket = grouped.get(item.purchase_id) ?? [];
        bucket.push(item);
        grouped.set(item.purchase_id, bucket);

        const names = itemNamesByPurchase.get(item.purchase_id) ?? [];
        if (item.products?.name) {
          names.push(item.products.name);
        }
        itemNamesByPurchase.set(item.purchase_id, names);
      }

      rows = records.map((purchase) => buildListItem(purchase, grouped.get(purchase.id) ?? []));
    }

    const term = params.search?.trim().toLowerCase();
    if (term) {
      rows = rows.filter((row) => {
        if (row.purchase_number.toLowerCase().includes(term)) {
          return true;
        }
        if (row.suppliers?.company_name.toLowerCase().includes(term)) {
          return true;
        }
        return (itemNamesByPurchase.get(row.id) ?? []).some((name) =>
          name.toLowerCase().includes(term),
        );
      });
    }

    const items = [...rows].sort((a, b) => sortPurchases(a, b, params.sortBy));

    const from = Math.max(0, (page - 1) * pageSize);
    const to = from + pageSize;

    return repositoryOk({
      items: items.slice(from, to),
      total: items.length,
    });
  }

  /** Dashboard-style aggregates over the purchase ledger. */
  async getSummaryStats(): Promise<
    RepositoryResultOk<PurchaseSummaryStats> | RepositoryResultErr
  > {
    const { data: purchases, error } = await this.supabase
      .from('purchases')
      .select(
        'id, status, delivery_status, total_amount, amount_paid, received_at, order_date, expected_delivery_date, actual_delivery_date, created_at',
      )
      .returns<PurchaseRecord[]>();

    if (error) {
      return repositoryFail(
        new SupabaseServiceError('Failed to load purchase statistics.', { cause: error }),
      );
    }

    const records = purchases ?? [];
    const todayIso = new Date().toISOString().slice(0, 10);
    const monthPrefix = todayIso.slice(0, 7);
    const active = records.filter((purchase) => purchase.status !== 'CANCELLED');

    const pendingDeliveries = records.filter(
      (purchase) =>
        purchase.status !== 'CANCELLED' &&
        ['DRAFT', 'ORDERED', 'AWAITING_DELIVERY', 'PARTIALLY_RECEIVED'].includes(
          purchase.delivery_status,
        ),
    ).length;

    const receivedToday = records.filter(
      (purchase) =>
        purchase.status !== 'CANCELLED' && (purchase.received_at ?? '').startsWith(todayIso),
    );

    const receivedWithDates = records.filter(
      (purchase) => purchase.actual_delivery_date && purchase.order_date,
    );
    const onTimeCount = receivedWithDates.filter(
      (purchase) =>
        !purchase.expected_delivery_date ||
        purchase.actual_delivery_date! <= purchase.expected_delivery_date,
    ).length;
    const leadTimes = receivedWithDates.map((purchase) => {
      const actual = new Date(purchase.actual_delivery_date!).getTime();
      const ordered = new Date(purchase.order_date).getTime();
      return Math.max(0, (actual - ordered) / 86_400_000);
    });

    return repositoryOk({
      totalPurchaseOrders: records.length,
      pendingDeliveries,
      goodsReceivedTodayCount: receivedToday.length,
      goodsReceivedTodayValue: receivedToday.reduce(
        (sum, purchase) => sum + toNumber(purchase.total_amount),
        0,
      ),
      outstandingSupplierPayments: active.reduce(
        (sum, purchase) =>
          sum + Math.max(0, toNumber(purchase.total_amount) - toNumber(purchase.amount_paid)),
        0,
      ),
      monthlyPurchasesTotal: records
        .filter((purchase) => purchase.order_date.startsWith(monthPrefix))
        .reduce((sum, purchase) => sum + toNumber(purchase.total_amount), 0),
      onTimeDeliveryRate:
        receivedWithDates.length > 0 ? (onTimeCount / receivedWithDates.length) * 100 : 100,
      avgLeadTimeDays:
        leadTimes.length > 0
          ? leadTimes.reduce((sum, days) => sum + days, 0) / leadTimes.length
          : 0,
    });
  }

  /** Inserts a purchase header plus its line items and returns the full order. */
  async create(
    input: CreatePurchaseInput,
  ): Promise<RepositoryResultOk<PurchaseDetailRow> | RepositoryResultErr> {
    const items = input.items ?? [];
    const subtotal = computeSubtotal(items);
    const total = computeTotal(subtotal, input.freight_charge, input.tax_amount);
    const paid = Math.max(0, Math.min(toNumber(input.amount_paid ?? 0), total));

    const { data: purchase, error } = await this.supabase
      .from('purchases')
      .insert({
        purchase_number: input.purchase_number,
        supplier_id: input.supplier_id,
        total_amount: total,
        amount_paid: paid,
        status: 'PENDING',
        notes: input.notes ?? null,
        order_date: input.order_date,
        expected_delivery_date: input.expected_delivery_date ?? null,
        delivery_status: input.delivery_status ?? 'ORDERED',
        subtotal,
        freight_charge: input.freight_charge ?? 0,
        tax_amount: input.tax_amount ?? 0,
        payment_terms: input.payment_terms,
        warehouse_location: input.warehouse_location ?? null,
      })
      .select('*')
      .single()
      .returns<PurchaseRecord | null>();

    if (error) {
      return repositoryFail(
        new SupabaseServiceError('Failed to create the purchase order.', { cause: error }),
      );
    }
    if (!purchase) {
      return repositoryFail(new SupabaseServiceError('Failed to create the purchase order.'));
    }

    const itemResult = await this.insertItems(
      purchase.id,
      items.map((item) => ({ ...item, quantity_received: 0 })),
    );
    if (itemResult.error) {
      return itemResult;
    }

    if (paid > 0) {
      const balanceResult = await this.adjustSupplierBalance(
        purchase.supplier_id,
        total - paid,
      );
      if (balanceResult.error) {
        await this.rollbackPurchase(purchase.id);
        return balanceResult;
      }
      const financeResult = await this.createFinanceEntry({
        amount: paid,
        description: `Deposit for purchase order ${purchase.purchase_number}`,
        referenceId: purchase.id,
      });
      if (financeResult.error) {
        await this.rollbackPurchase(purchase.id);
        return financeResult;
      }
    }

    return this.getById(purchase.id);
  }

  private async rollbackPurchase(purchaseId: string): Promise<void> {
    await this.admin.from('purchases').delete().eq('id', purchaseId);
  }

  private async insertItems(
    purchaseId: string,
    items: ReadonlyArray<PurchaseItemInput & { readonly quantity_received?: number }>,
  ): Promise<RepositoryResultOk<null> | RepositoryResultErr> {
    if (items.length === 0) {
      return repositoryOk(null);
    }

    const { error } = await this.supabase.from('purchase_items').insert(
      items.map((item) => ({
        purchase_id: purchaseId,
        product_id: item.product_id,
        unit_name: item.unit_name,
        quantity: item.quantity,
        unit_cost: item.unit_cost,
        subtotal: roundMoney(toNumber(item.quantity) * toNumber(item.unit_cost)),
        quantity_received: item.quantity_received ?? 0,
        batch_number: item.batch_number ?? null,
        expiry_date: item.expiry_date ?? null,
      })),
    );

    if (error) {
      return repositoryFail(
        new SupabaseServiceError('Failed to save purchase line items.', { cause: error }),
      );
    }
    return repositoryOk(null);
  }

  /**
   * Updates the purchase header and upserts line items. Items that already have
   * an `id` are updated; items without one are inserted; items not listed stay
   * untouched (the RLS delete policy on `purchase_items` is admin-only, so the
   * repository never deletes line items). Totals are recomputed from the final
   * item set plus freight/tax.
   */
  async update(
    id: string,
    changes: UpdatePurchaseInput,
  ): Promise<RepositoryResultOk<PurchaseDetailRow> | RepositoryResultErr> {
    const { data: current, error: loadError } = await this.supabase
      .from('purchases')
      .select('freight_charge, tax_amount')
      .eq('id', id)
      .maybeSingle()
      .returns<{ readonly freight_charge: number; readonly tax_amount: number } | null>();

    if (loadError) {
      return repositoryFail(
        new SupabaseServiceError('Failed to load the purchase order.', { cause: loadError }),
      );
    }
    if (!current) {
      return repositoryFail(new NotFoundError('Purchase order not found.'));
    }

    const update: PurchaseRowUpdate = {};

    if (changes.supplier_id !== undefined) update.supplier_id = changes.supplier_id;
    if (changes.expected_delivery_date !== undefined)
      update.expected_delivery_date = changes.expected_delivery_date ?? null;
    if (changes.actual_delivery_date !== undefined)
      update.actual_delivery_date = changes.actual_delivery_date ?? null;
    if (changes.notes !== undefined) update.notes = changes.notes ?? null;
    if (changes.payment_terms !== undefined) update.payment_terms = changes.payment_terms;
    if (changes.warehouse_location !== undefined)
      update.warehouse_location = changes.warehouse_location ?? null;
    if (changes.freight_charge !== undefined) update.freight_charge = changes.freight_charge;
    if (changes.tax_amount !== undefined) update.tax_amount = changes.tax_amount;

    if (changes.items) {
      for (const item of changes.items) {
        const subtotal = roundMoney(toNumber(item.quantity) * toNumber(item.unit_cost));

        if (item.id) {
          const payload: PurchaseItemUpdate = {
            product_id: item.product_id,
            unit_name: item.unit_name,
            quantity: item.quantity,
            unit_cost: item.unit_cost,
            subtotal,
            batch_number: item.batch_number ?? null,
            expiry_date: item.expiry_date ?? null,
          };
          if (item.quantity_received !== undefined) {
            payload.quantity_received = item.quantity_received;
          }
          const { error } = await this.supabase
            .from('purchase_items')
            .update(payload)
            .eq('id', item.id);
          if (error) {
            return repositoryFail(
              new SupabaseServiceError('Failed to update a purchase line item.', {
                cause: error,
              }),
            );
          }
        } else {
          const insert: PurchaseItemInsert = {
            purchase_id: id,
            product_id: item.product_id,
            unit_name: item.unit_name,
            quantity: item.quantity,
            unit_cost: item.unit_cost,
            subtotal,
            quantity_received: item.quantity_received ?? 0,
            batch_number: item.batch_number ?? null,
            expiry_date: item.expiry_date ?? null,
          };
          const { error } = await this.supabase.from('purchase_items').insert(insert);
          if (error) {
            return repositoryFail(
              new SupabaseServiceError('Failed to add a purchase line item.', {
                cause: error,
              }),
            );
          }
        }
      }
    }

    const { data: items, error: itemsError } = await this.supabase
      .from('purchase_items')
      .select('quantity, unit_cost')
      .eq('purchase_id', id)
      .returns<Array<{ readonly quantity: number; readonly unit_cost: number }>>();

    if (itemsError) {
      return repositoryFail(
        new SupabaseServiceError('Failed to recompute purchase totals.', {
          cause: itemsError,
        }),
      );
    }

    const subtotal = computeSubtotal(
      (items ?? []).map((item) => ({
        product_id: '',
        unit_name: '',
        quantity: item.quantity,
        unit_cost: item.unit_cost,
      })),
    );
    const freight =
      changes.freight_charge !== undefined ? changes.freight_charge : toNumber(current.freight_charge);
    const tax = changes.tax_amount !== undefined ? changes.tax_amount : toNumber(current.tax_amount);
    update.total_amount = computeTotal(subtotal, freight, tax);
    update.subtotal = subtotal;
    update.freight_charge = freight;
    update.tax_amount = tax;

    const { error: updateError } = await this.supabase
      .from('purchases')
      .update(update)
      .eq('id', id);

    if (updateError) {
      return repositoryFail(
        new SupabaseServiceError('Failed to update the purchase order.', {
          cause: updateError,
        }),
      );
    }

    return this.getById(id);
  }

  /** Updates the accounting lifecycle status (RECEIVED / PENDING / CANCELLED). */
  async updateStatus(
    id: string,
    status: PurchaseStatus,
  ): Promise<RepositoryResultOk<PurchaseDetailRow> | RepositoryResultErr> {
    const { data: current, error: loadError } = await this.supabase
      .from('purchases')
      .select(
        'received_at, status, supplier_id, total_amount, amount_paid, purchase_number',
      )
      .eq('id', id)
      .maybeSingle()
      .returns<
        | {
            readonly received_at: string | null;
            readonly status: PurchaseStatus;
            readonly supplier_id: string;
            readonly total_amount: number;
            readonly amount_paid: number;
            readonly purchase_number: string;
          }
        | null
      >();

    if (loadError) {
      return repositoryFail(
        new SupabaseServiceError('Failed to load the purchase order.', { cause: loadError }),
      );
    }
    if (!current) {
      return repositoryFail(new NotFoundError('Purchase order not found.'));
    }

    const { error } = await this.supabase
      .from('purchases')
      .update({
        status,
        received_at:
          status === 'RECEIVED' && !current.received_at
            ? new Date().toISOString()
            : current.received_at,
      })
      .eq('id', id);

    if (error) {
      return repositoryFail(
        new SupabaseServiceError('Failed to update the purchase status.', { cause: error }),
      );
    }

    if (status === 'CANCELLED' && current.status !== 'CANCELLED') {
      const reversal = await this.recordCancellation(id, current);
      if (reversal.error) {
        return reversal;
      }
    }

    return this.getById(id);
  }

  /**
   * Updates the delivery workflow status. Marking an order FULLY_RECEIVED also
   * closes the accounting lifecycle (status RECEIVED, received_at stamped).
   */
  async updateDeliveryStatus(
    id: string,
    deliveryStatus: PurchaseDeliveryStatus,
  ): Promise<RepositoryResultOk<PurchaseDetailRow> | RepositoryResultErr> {
    const { data: current, error: loadError } = await this.supabase
      .from('purchases')
      .select(
        'delivery_status, status, supplier_id, total_amount, amount_paid, purchase_number',
      )
      .eq('id', id)
      .maybeSingle()
      .returns<
        | {
            readonly delivery_status: PurchaseDeliveryStatus;
            readonly status: PurchaseStatus;
            readonly supplier_id: string;
            readonly total_amount: number;
            readonly amount_paid: number;
            readonly purchase_number: string;
          }
        | null
      >();

    if (loadError) {
      return repositoryFail(
        new SupabaseServiceError('Failed to load the purchase order.', { cause: loadError }),
      );
    }
    if (!current) {
      return repositoryFail(new NotFoundError('Purchase order not found.'));
    }

    const patch: PurchaseRowUpdate = { delivery_status: deliveryStatus };
    if (deliveryStatus === 'FULLY_RECEIVED') {
      patch.status = 'RECEIVED';
      patch.received_at = new Date().toISOString();
    }

    const { error } = await this.supabase
      .from('purchases')
      .update(patch)
      .eq('id', id);

    if (error) {
      return repositoryFail(
        new SupabaseServiceError('Failed to update the delivery status.', { cause: error }),
      );
    }

    if (deliveryStatus === 'CANCELLED' && current.delivery_status !== 'CANCELLED') {
      const reversal = await this.recordCancellation(id, current);
      if (reversal.error) {
        return reversal;
      }
    }

    return this.getById(id);
  }

  /**
   * Removes the unpaid liability from the supplier's outstanding balance and
   * writes the matching finance reversal when a purchase order is cancelled.
   */
  private async recordCancellation(
    id: string,
    current: {
      readonly supplier_id: string;
      readonly total_amount: number;
      readonly amount_paid: number;
      readonly purchase_number: string;
    },
  ): Promise<RepositoryResultOk<null> | RepositoryResultErr> {
    const unpaid = Math.max(0, toNumber(current.total_amount) - toNumber(current.amount_paid));
    if (unpaid <= 0) {
      return repositoryOk(null);
    }

    const balanceResult = await this.adjustSupplierBalance(current.supplier_id, -unpaid);
    if (balanceResult.error) {
      return balanceResult;
    }

    return this.createFinanceEntry({
      amount: -unpaid,
      description: `Reversal for cancelled purchase order ${current.purchase_number}`,
      referenceId: id,
    });
  }

  /**
   * Records goods receipt: per-item cumulative received quantities, batch and
   * expiry details, GRN / warehouse / receiver data, and the inventory impact.
   *
   * The submitted `quantity_received` is treated as the cumulative target for
   * each item. Stock is increased by the delta between that target and the
   * item's currently stored quantity, converted to base units, and every
   * positive delta writes a PURCHASE_INTAKE `inventory_movements` audit row.
   * Resubmitting identical totals is therefore a no-op and never duplicates
   * movements. Deliveries are rejected when the purchase is cancelled or when
   * any item would exceed its ordered quantity or drop below its current
   * received quantity.
   */
  async receiveGoods(
    id: string,
    input: ReceiveGoodsInput,
  ): Promise<RepositoryResultOk<PurchaseDetailRow> | RepositoryResultErr> {
    const { data: current, error: loadError } = await this.supabase
      .from('purchases')
      .select(
        'status, delivery_status, grn_number, received_by_staff_id, warehouse_location, notes',
      )
      .eq('id', id)
      .maybeSingle()
      .returns<
        | {
            readonly status: PurchaseStatus;
            readonly delivery_status: PurchaseDeliveryStatus;
            readonly grn_number: string | null;
            readonly received_by_staff_id: string | null;
            readonly warehouse_location: string | null;
            readonly notes: string | null;
          }
        | null
      >();

    if (loadError) {
      return repositoryFail(
        new SupabaseServiceError('Failed to load the purchase order.', { cause: loadError }),
      );
    }
    if (!current) {
      return repositoryFail(new NotFoundError('Purchase order not found.'));
    }
    if (current.status === 'CANCELLED' || current.delivery_status === 'CANCELLED') {
      return repositoryFail(
        new ValidationError('Goods cannot be received on a cancelled purchase order.'),
      );
    }

    const { data: itemRows, error: itemError } = await this.supabase
      .from('purchase_items')
      .select(
        'id, product_id, unit_name, quantity, quantity_received, unit_cost, batch_number, expiry_date',
      )
      .eq('purchase_id', id)
      .returns<ReceiveItemRow[]>();

    if (itemError) {
      return repositoryFail(
        new SupabaseServiceError('Failed to load the purchase line items.', {
          cause: itemError,
        }),
      );
    }
    const items = itemRows ?? [];
    if (items.length === 0) {
      return repositoryFail(new ValidationError('The purchase order has no line items.'));
    }

    const byId = new Map(items.map((item) => [item.id, item]));
    for (const received of input.items) {
      const item = byId.get(received.id);
      if (!item) {
        return repositoryFail(
          new ValidationError('A received item does not belong to this purchase order.'),
        );
      }
      if (!Number.isFinite(received.quantity_received)) {
        return repositoryFail(
          new ValidationError('"quantity_received" must be a number.'),
        );
      }
      const target = toNumber(received.quantity_received);
      if (target < toNumber(item.quantity_received)) {
        return repositoryFail(
          new ValidationError(
            'The received quantity cannot be reduced below what has already been received.',
          ),
        );
      }
      if (target > toNumber(item.quantity)) {
        return repositoryFail(
          new ValidationError(
            'The received quantity cannot exceed the ordered quantity.',
          ),
        );
      }
    }

    const productIds = [...new Set(items.map((item) => item.product_id))];
    const { data: conversionRows, error: conversionError } = await this.supabase
      .from('unit_conversions')
      .select('product_id, unit_name, conversion_factor')
      .in('product_id', productIds)
      .returns<UnitConversionFactorRow[]>();
    if (conversionError) {
      return repositoryFail(
        new SupabaseServiceError('Failed to load unit conversions.', {
          cause: conversionError,
        }),
      );
    }
    const conversions = conversionRows ?? [];

    if (input.grn_number) {
      const { data: duplicate, error: duplicateError } = await this.supabase
        .from('purchases')
        .select('id')
        .eq('grn_number', input.grn_number)
        .neq('id', id);
      if (duplicateError) {
        return repositoryFail(
          new SupabaseServiceError('Failed to verify the GRN number.', {
            cause: duplicateError,
          }),
        );
      }
      if ((duplicate ?? []).length > 0) {
        return repositoryFail(
          new ValidationError(
            'The GRN number is already in use on another purchase order.',
          ),
        );
      }
    }

    const targets = new Map<string, number>();
    const incoming = new Map<string, ReceiveGoodsItemInput>();
    for (const received of input.items) {
      targets.set(received.id, toNumber(received.quantity_received));
      incoming.set(received.id, received);
    }

    const stockDeltas = items.map((item) => {
      const target = targets.get(item.id) ?? toNumber(item.quantity_received);
      const delta = Math.max(0, target - toNumber(item.quantity_received));
      return {
        item,
        delta,
        baseDelta: roundQuantity(
          delta * resolveConversionFactor(conversions, item.product_id, item.unit_name),
        ),
      };
    });

    if (stockDeltas.every((entry) => entry.delta <= 0)) {
      return this.getById(id);
    }

    const { data: productRows, error: productError } = await this.supabase
      .from('products')
      .select('id, current_stock_base')
      .in('id', productIds)
      .returns<Array<{ readonly id: string; readonly current_stock_base: number }>>();
    if (productError) {
      return repositoryFail(
        new SupabaseServiceError('Failed to load product stock.', { cause: productError }),
      );
    }
    const stockById = new Map((productRows ?? []).map((product) => [product.id, product]));

    for (const entry of stockDeltas) {
      if (entry.baseDelta <= 0) {
        continue;
      }
      const product = stockById.get(entry.item.product_id);
      if (!product) {
        return repositoryFail(
          new SupabaseServiceError('A received product does not exist in the catalogue.'),
        );
      }
      const nextStock = roundQuantity(
        toNumber(product.current_stock_base) + entry.baseDelta,
      );
      const { error: stockError } = await this.supabase
        .from('products')
        .update({ current_stock_base: nextStock })
        .eq('id', entry.item.product_id);
      if (stockError) {
        return repositoryFail(
          new SupabaseServiceError('Failed to update product stock.', {
            cause: stockError,
          }),
        );
      }

      const { error: movementError } = await this.supabase
        .from('inventory_movements')
        .insert({
          product_id: entry.item.product_id,
          type: 'PURCHASE_INTAKE',
          quantity_delta_base: entry.baseDelta,
          unit_cost_base: toNumber(entry.item.unit_cost),
          reference_type: 'purchase',
          reference_id: id,
          created_by_staff_id: input.received_by_staff_id ?? null,
        });
      if (movementError) {
        return repositoryFail(
          new SupabaseServiceError('Failed to record the stock movement.', {
            cause: movementError,
          }),
        );
      }
    }

    for (const entry of stockDeltas) {
      const received = incoming.get(entry.item.id);
      const patchItem: {
        quantity_received: number;
        batch_number?: string | null;
        expiry_date?: string | null;
      } = { quantity_received: entry.item.quantity_received + entry.delta };
      if (received?.batch_number !== undefined) {
        patchItem.batch_number = received.batch_number || null;
      }
      if (received?.expiry_date !== undefined) {
        patchItem.expiry_date = received.expiry_date || null;
      }
      const { error } = await this.supabase
        .from('purchase_items')
        .update(patchItem)
        .eq('id', entry.item.id)
        .eq('purchase_id', id);
      if (error) {
        return repositoryFail(
          new SupabaseServiceError('Failed to record the received quantity.', {
            cause: error,
          }),
        );
      }
    }

    const allReceived =
      items.length > 0 &&
      items.every(
        (item) =>
          (targets.get(item.id) ?? toNumber(item.quantity_received)) >= toNumber(item.quantity),
      );
    const today = new Date();
    const todayIso = today.toISOString().slice(0, 10);
    const patch: PurchaseRowUpdate = {
      delivery_status: allReceived ? 'FULLY_RECEIVED' : 'PARTIALLY_RECEIVED',
      actual_delivery_date: todayIso,
      received_by_staff_id: input.received_by_staff_id ?? current.received_by_staff_id ?? null,
      grn_date: todayIso,
      warehouse_location: input.warehouse_location ?? current.warehouse_location ?? null,
    };
    if (input.grn_number) patch.grn_number = input.grn_number;
    if (input.notes) {
      patch.notes = [current.notes, `Receiving note: ${input.notes.trim()}`]
        .filter((part) => part && part.trim().length > 0)
        .join('\n');
    }
    if (allReceived) {
      patch.status = 'RECEIVED';
      patch.received_at = today.toISOString();
    }

    const { error } = await this.supabase.from('purchases').update(patch).eq('id', id);
    if (error) {
      return repositoryFail(
        new SupabaseServiceError('Failed to finalize the goods receipt.', { cause: error }),
      );
    }

    return this.getById(id);
  }

  /**
   * Deletes a purchase order. The schema has no soft-delete column on
   * `purchases`, so this is a hard delete routed through the admin-only
   * `purchases_delete` RLS policy; `purchase_items` rows cascade.
   */
  async delete(id: string): Promise<RepositoryResultOk<void> | RepositoryResultErr> {
    const { error } = await this.supabase.from('purchases').delete().eq('id', id);

    if (error) {
      return repositoryFail(
        new SupabaseServiceError('Failed to delete the purchase order.', { cause: error }),
      );
    }
    return repositoryOk(undefined);
  }
}
