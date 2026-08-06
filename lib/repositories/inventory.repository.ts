import { Repository } from './base-repository';
import {
  repositoryFail,
  repositoryOk,
  type RepositoryResultErr,
  type RepositoryResultOk,
} from './repository.types';
import { NotFoundError, SupabaseServiceError } from '@/lib/errors/app-error';
import {
  classifyProductStatus,
  type ProductRecord,
  type ProductSearchRow,
  type ProductStockStatus,
} from './product.repository';

/**
 * Inventory repository (Module 5A — Inventory Backend).
 *
 * A read-only lens over the stock tables. Every quantity already lives in the
 * `products` ledger columns (`current_stock_base`, `reorder_level_base`); the
 * immutable audit trail lives in `inventory_movements`; batch/expiry data is
 * captured per received line on `purchase_items`. This repository only reads
 * and summarises those tables through the typed (RLS-aware) Supabase client —
 * stock writes belong to the Purchases workflow and this module never calls
 * `create` / `update` / `delete` (they stay `NotImplementedError`).
 */

export type StockMovementType =
  | 'PURCHASE_INTAKE'
  | 'SALE'
  | 'ADJUSTMENT'
  | 'DAMAGE_WRITEOFF'
  | 'RETURN';

export type StockAdjustmentReason =
  | 'DAMAGED'
  | 'EXPIRED'
  | 'LEAKED'
  | 'THEFT'
  | 'PERSONAL_USE'
  | 'COUNT_RECONCILIATION';

export type InventoryStockStatus = ProductStockStatus;

export type InventorySortOption =
  | 'name-asc'
  | 'name-desc'
  | 'stock-asc'
  | 'stock-desc'
  | 'price-desc'
  | 'value-desc';

/** An inventory item: a product row with its category and selling units. */
export type InventoryItemRow = ProductSearchRow;

export interface InventorySearchParams {
  readonly page: number;
  readonly pageSize: number;
  readonly search?: string;
  readonly categoryId?: string;
  readonly status?: InventoryStockStatus | '';
  readonly sortBy?: InventorySortOption;
}

export interface InventorySearchResult {
  readonly items: InventoryItemRow[];
  readonly total: number;
}

/** Dashboard-style aggregate statistics over the active catalogue. */
export interface InventorySummaryStats {
  readonly totalProducts: number;
  readonly totalStockUnits: number;
  readonly totalInventoryValue: number;
  readonly totalSellingValue: number;
  readonly inStockCount: number;
  readonly lowStockCount: number;
  readonly criticalStockCount: number;
  readonly outOfStockCount: number;
  readonly totalCategories: number;
  readonly expiringSoonCount: number;
}

export interface InventoryMovementProduct {
  readonly id: string;
  readonly name: string;
  readonly code: string;
  readonly base_unit: string;
  readonly categories: { readonly name: string } | null;
}

/** One row of the immutable `inventory_movements` ledger with its product. */
export interface InventoryMovementRow {
  readonly id: string;
  readonly product_id: string;
  readonly type: StockMovementType;
  readonly quantity_delta_base: number;
  readonly unit_cost_base: number | null;
  readonly reference_type: string | null;
  readonly reference_id: string | null;
  readonly reason_code: StockAdjustmentReason | null;
  readonly reason: string | null;
  readonly created_by_staff_id: string | null;
  readonly created_at: string;
  readonly updated_at: string;
  readonly products: InventoryMovementProduct | null;
}

export interface InventoryMovementSearchParams {
  readonly page: number;
  readonly pageSize: number;
  readonly productId?: string;
  readonly type?: StockMovementType | '';
  readonly search?: string;
}

export interface InventoryMovementSearchResult {
  readonly items: InventoryMovementRow[];
  readonly total: number;
}

export interface ExpiringBatchOptions {
  readonly days?: number;
  readonly limit?: number;
}

/**
 * A received purchase line with an expiry date that is already past or falls
 * within the configured window. Batch/expiry lives on `purchase_items` because
 * the stock ledger has no expiry column.
 */
export interface ExpiringBatchRow {
  readonly id: string;
  readonly purchase_id: string;
  readonly product_id: string;
  readonly productName: string;
  readonly sku: string;
  readonly baseUnit: string;
  readonly unitName: string;
  readonly batchNumber: string | null;
  readonly expiryDate: string;
  readonly quantityReceived: number;
  readonly unitCost: number;
  readonly daysToExpiry: number;
  readonly expired: boolean;
}

/** A single product's stock position plus its movement summary. */
export interface ProductStockLookupRow {
  readonly product: InventoryItemRow;
  readonly movementsCount: number;
  readonly totalIn: number;
  readonly totalOut: number;
  readonly lastMovement: InventoryMovementRow | null;
}

/** A `purchase_items` line whose product reference no longer resolves. */
export interface OrphanedPurchaseItemRow {
  readonly id: string;
  readonly purchase_id: string;
  readonly product_id: string | null;
  readonly unit_name: string | null;
  readonly quantity_received: number | null;
}

const PRODUCT_SELECT = '*, categories(name), unit_conversions(*)';
const MOVEMENT_SELECT = '*, products(id, name, code, base_unit, categories(name))';

function escapeLike(value: string): string {
  return value.replace(/[%_\\]/g, (match) => `\\${match}`);
}

function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) {
    return max;
  }
  return Math.min(Math.max(Math.trunc(value), min), max);
}

function toNumber(value: unknown): number {
  const parsed = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

/** Fraction of reorder level remaining; Infinity when no reorder point set. */
function stockRemainingFraction(product: ProductRecord): number {
  const reorder = toNumber(product.reorder_level_base);
  if (reorder <= 0) {
    return Number.POSITIVE_INFINITY;
  }
  return toNumber(product.current_stock_base) / reorder;
}

function toDateKey(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(
    date.getDate(),
  ).padStart(2, '0')}`;
}

export class InventoryRepository extends Repository<ProductRecord> {
  protected readonly tableName = 'products';

  getAll(): Promise<RepositoryResultOk<InventoryItemRow[]> | RepositoryResultErr> {
    return this.search({ page: 1, pageSize: 1000 }).then((result) =>
      result.error ? result : repositoryOk(result.data.items),
    );
  }

  /** Returns a single inventory item (product + category + selling units). */
  async getById(id: string): Promise<RepositoryResultOk<InventoryItemRow> | RepositoryResultErr> {
    const { data, error } = await this.supabase
      .from('products')
      .select(PRODUCT_SELECT)
      .eq('id', id)
      .maybeSingle()
      .returns<InventoryItemRow | null>();

    if (error) {
      return repositoryFail(
        new SupabaseServiceError('Failed to load the inventory item.', { cause: error }),
      );
    }
    if (!data) {
      return repositoryFail(new NotFoundError('Inventory item not found.'));
    }
    return repositoryOk(data);
  }

  /**
   * Filters, sorts and paginates the active catalogue.
   *
   * Search and category filters are applied in SQL; stock-status filtering,
   * sorting and pagination are applied in JavaScript because the Critical/Low
   * thresholds are per-row arithmetic (`reorder_level_base * 0.5`) that
   * PostgREST filter values cannot express.
   */
  async search(
    params: InventorySearchParams,
  ): Promise<RepositoryResultOk<InventorySearchResult> | RepositoryResultErr> {
    const { page, pageSize } = params;

    let query = this.supabase.from('products').select(PRODUCT_SELECT).eq('is_active', true);

    const term = params.search?.trim();
    if (term) {
      const escaped = escapeLike(term);
      query = query.or(`name.ilike.%${escaped}%,code.ilike.%${escaped}%,categories.name.ilike.%${escaped}%`);
    }

    if (params.categoryId) {
      query = query.eq('category_id', params.categoryId);
    }

    const { data, error } = await query.returns<InventoryItemRow[]>();

    if (error) {
      return repositoryFail(
        new SupabaseServiceError('Failed to load inventory items.', { cause: error }),
      );
    }

    const items = (data ?? [])
      .filter((item) => !params.status || classifyProductStatus(item) === params.status)
      .sort((a, b) => sortItems(a, b, params.sortBy));

    const from = Math.max(0, (page - 1) * pageSize);
    const to = from + pageSize;

    return repositoryOk({
      items: items.slice(from, to),
      total: items.length,
    });
  }

  /** Aggregates the active catalogue into dashboard summary statistics. */
  async getSummaryStats(): Promise<RepositoryResultOk<InventorySummaryStats> | RepositoryResultErr> {
    const { data, error } = await this.supabase
      .from('products')
      .select(PRODUCT_SELECT)
      .eq('is_active', true)
      .returns<InventoryItemRow[]>();

    if (error) {
      return repositoryFail(
        new SupabaseServiceError('Failed to load inventory summary.', { cause: error }),
      );
    }

    const items = data ?? [];
    const todayKey = toDateKey(new Date());
    const endDate = new Date();
    endDate.setDate(endDate.getDate() + 30);

    const { count: categoryCount, error: categoryError } = await this.supabase
      .from('categories')
      .select('id', { count: 'exact', head: true })
      .eq('is_active', true);

    if (categoryError) {
      return repositoryFail(
        new SupabaseServiceError('Failed to load inventory summary.', { cause: categoryError }),
      );
    }

    const { count: expiringCount, error: expiringError } = await this.supabase
      .from('purchase_items')
      .select('id', { count: 'exact', head: true })
      .not('expiry_date', 'is', null)
      .lte('expiry_date', toDateKey(endDate))
      .gt('quantity_received', 0);

    if (expiringError) {
      return repositoryFail(
        new SupabaseServiceError('Failed to load inventory summary.', { cause: expiringError }),
      );
    }

    const stats = items.reduce(
      (acc, item) => {
        acc.totalStockUnits += toNumber(item.current_stock_base);
        acc.totalInventoryValue +=
          toNumber(item.current_stock_base) * toNumber(item.cost_price_base);
        acc.totalSellingValue +=
          toNumber(item.current_stock_base) * toNumber(item.selling_price_base);
        const status = classifyProductStatus(item);
        if (status === 'Out of Stock') acc.outOfStockCount += 1;
        if (status === 'Critical') acc.criticalStockCount += 1;
        if (status === 'Low Stock') acc.lowStockCount += 1;
        if (status === 'In Stock') acc.inStockCount += 1;
        return acc;
      },
      {
        totalProducts: items.length,
        totalStockUnits: 0,
        totalInventoryValue: 0,
        totalSellingValue: 0,
        inStockCount: 0,
        lowStockCount: 0,
        criticalStockCount: 0,
        outOfStockCount: 0,
        totalCategories: categoryCount ?? 0,
        expiringSoonCount: expiringCount ?? 0,
      },
    );

    return repositoryOk(stats);
  }

  /** Products at or under their reorder point (Low Stock + Critical). */
  async getLowStockProducts(limit = 100): Promise<RepositoryResultOk<InventoryItemRow[]> | RepositoryResultErr> {
    const result = await this.search({ page: 1, pageSize: 1000 });
    if (result.error) {
      return result;
    }

    const items = result.data.items
      .filter((item) => {
        const status = classifyProductStatus(item);
        return status === 'Low Stock' || status === 'Critical';
      })
      .sort((a, b) => stockRemainingFraction(a) - stockRemainingFraction(b));

    return repositoryOk(items.slice(0, clamp(limit, 1, 1000)));
  }

  /** Products whose stock is fully exhausted. */
  async getOutOfStockProducts(limit = 100): Promise<RepositoryResultOk<InventoryItemRow[]> | RepositoryResultErr> {
    const result = await this.search({ page: 1, pageSize: 1000 });
    if (result.error) {
      return result;
    }

    const items = result.data.items
      .filter((item) => classifyProductStatus(item) === 'Out of Stock')
      .sort((a, b) => a.name.localeCompare(b.name));

    return repositoryOk(items.slice(0, clamp(limit, 1, 1000)));
  }

  /**
   * Received batches that are already expired or expiring within `days`
   * (default 30). Expiry data is captured per received line on
   * `purchase_items`, so the query joins the product for display fields.
   */
  async getExpiringBatches(
    options: ExpiringBatchOptions = {},
  ): Promise<RepositoryResultOk<ExpiringBatchRow[]> | RepositoryResultErr> {
    const days = clamp(options.days ?? 30, 1, 365);
    const limit = clamp(options.limit ?? 100, 1, 1000);
    const endDate = new Date();
    endDate.setDate(endDate.getDate() + days);
    const todayKey = toDateKey(new Date());

    const { data, error } = await this.supabase
      .from('purchase_items')
      .select('id, purchase_id, product_id, unit_name, batch_number, expiry_date, quantity_received, unit_cost, products(id, name, code, base_unit)')
      .not('expiry_date', 'is', null)
      .lte('expiry_date', toDateKey(endDate))
      .gt('quantity_received', 0)
      .order('expiry_date', { ascending: true })
      .limit(limit)
      .returns<
        Array<{
          readonly id: string;
          readonly purchase_id: string;
          readonly product_id: string;
          readonly unit_name: string;
          readonly batch_number: string | null;
          readonly expiry_date: string;
          readonly quantity_received: number;
          readonly unit_cost: number;
          readonly products: { readonly id: string; readonly name: string; readonly code: string; readonly base_unit: string } | null;
        }>
      >();

    if (error) {
      return repositoryFail(
        new SupabaseServiceError('Failed to load expiring batches.', { cause: error }),
      );
    }

    const todayMs = new Date(`${todayKey}T00:00:00`).getTime();
    const rows = (data ?? []).map((row) => {
      const expiryKey = row.expiry_date.slice(0, 10);
      const expiryMs = new Date(`${expiryKey}T00:00:00`).getTime();
      const daysToExpiry = Math.round((expiryMs - todayMs) / 86_400_000);
      return {
        id: row.id,
        purchase_id: row.purchase_id,
        product_id: row.product_id,
        productName: row.products?.name ?? 'Unknown product',
        sku: row.products?.code ?? '',
        baseUnit: row.products?.base_unit ?? 'Piece',
        unitName: row.unit_name,
        batchNumber: row.batch_number ?? null,
        expiryDate: expiryKey,
        quantityReceived: toNumber(row.quantity_received),
        unitCost: toNumber(row.unit_cost),
        daysToExpiry,
        expired: daysToExpiry < 0,
      };
    });

    return repositoryOk(rows);
  }

  /** The most recent stock movements across the ledger. */
  async getRecentMovements(limit = 20): Promise<RepositoryResultOk<InventoryMovementRow[]> | RepositoryResultErr> {
    const { data, error } = await this.supabase
      .from('inventory_movements')
      .select(MOVEMENT_SELECT)
      .order('created_at', { ascending: false })
      .limit(clamp(limit, 1, 500))
      .returns<InventoryMovementRow[]>();

    if (error) {
      return repositoryFail(
        new SupabaseServiceError('Failed to load recent stock movements.', { cause: error }),
      );
    }
    return repositoryOk(data ?? []);
  }

  /** Filters, sorts and paginates the full movement audit trail. */
  async getMovementHistory(
    params: InventoryMovementSearchParams,
  ): Promise<RepositoryResultOk<InventoryMovementSearchResult> | RepositoryResultErr> {
    const { page, pageSize } = params;

    let query = this.supabase
      .from('inventory_movements')
      .select(MOVEMENT_SELECT, { count: 'exact' });

    if (params.productId) {
      query = query.eq('product_id', params.productId);
    }
    if (params.type) {
      query = query.eq('type', params.type);
    }

    const term = params.search?.trim();
    if (term) {
      const escaped = escapeLike(term);
      query = query.or(`products.name.ilike.%${escaped}%`);
    }

    const from = Math.max(0, (page - 1) * pageSize);
    const to = from + pageSize - 1;

    const { data, count, error } = await query
      .order('created_at', { ascending: false })
      .range(from, to)
      .returns<InventoryMovementRow[]>();

    if (error) {
      return repositoryFail(
        new SupabaseServiceError('Failed to load movement history.', { cause: error }),
      );
    }

    return repositoryOk({
      items: data ?? [],
      total: count ?? (data ?? []).length,
    });
  }

  /** A single product's stock position and its movement summary. */
  async getProductStock(
    productId: string,
  ): Promise<RepositoryResultOk<ProductStockLookupRow> | RepositoryResultErr> {
    const product = await this.getById(productId);
    if (product.error) {
      return product;
    }

    const { data, error } = await this.supabase
      .from('inventory_movements')
      .select(MOVEMENT_SELECT)
      .eq('product_id', productId)
      .order('created_at', { ascending: false })
      .returns<InventoryMovementRow[]>();

    if (error) {
      return repositoryFail(
        new SupabaseServiceError('Failed to load product stock.', { cause: error }),
      );
    }

    const movements = data ?? [];
    let totalIn = 0;
    let totalOut = 0;
    for (const movement of movements) {
      const delta = toNumber(movement.quantity_delta_base);
      if (delta >= 0) {
        totalIn += delta;
      } else {
        totalOut += Math.abs(delta);
      }
    }

    return repositoryOk({
      product: product.data,
      movementsCount: movements.length,
      totalIn,
      totalOut,
      lastMovement: movements[0] ?? null,
    });
  }

  /**
   * All movement rows (newest-first) for analytics and validation. Capped at
   * 1000, consistent with the other catalogue-wide reads in this repository.
   */
  async getAllMovements(
    limit = 1000,
  ): Promise<RepositoryResultOk<InventoryMovementRow[]> | RepositoryResultErr> {
    const { data, error } = await this.supabase
      .from('inventory_movements')
      .select(MOVEMENT_SELECT)
      .order('created_at', { ascending: false })
      .limit(clamp(limit, 1, 1000))
      .returns<InventoryMovementRow[]>();

    if (error) {
      return repositoryFail(
        new SupabaseServiceError('Failed to load inventory movements.', { cause: error }),
      );
    }
    return repositoryOk(data ?? []);
  }

  /**
   * `purchase_items` lines whose product no longer exists. The join returns
   * `products: null` when the FK is broken, so orphaned records are detected
   * without assuming the FK is enforced.
   */
  async getOrphanedPurchaseItems(): Promise<RepositoryResultOk<OrphanedPurchaseItemRow[]> | RepositoryResultErr> {
    const { data, error } = await this.supabase
      .from('purchase_items')
      .select('id, purchase_id, product_id, unit_name, quantity_received, products(id)')
      .returns<
        Array<{
          readonly id: string;
          readonly purchase_id: string;
          readonly product_id: string | null;
          readonly unit_name: string | null;
          readonly quantity_received: number | null;
          readonly products: { readonly id: string } | null;
        }>
      >();

    if (error) {
      return repositoryFail(
        new SupabaseServiceError('Failed to scan purchase items.', { cause: error }),
      );
    }

    const rows = (data ?? [])
      .filter((row) => !row.products)
      .map((row) => ({
        id: row.id,
        purchase_id: row.purchase_id,
        product_id: row.product_id ?? null,
        unit_name: row.unit_name ?? null,
        quantity_received: row.quantity_received === null ? null : toNumber(row.quantity_received),
      }));

    return repositoryOk(rows);
  }
}

function sortItems(a: ProductRecord, b: ProductRecord, sortBy: InventorySortOption | undefined): number {
  switch (sortBy) {
    case 'name-desc':
      return b.name.localeCompare(a.name);
    case 'stock-asc':
      return toNumber(a.current_stock_base) - toNumber(b.current_stock_base);
    case 'stock-desc':
      return toNumber(b.current_stock_base) - toNumber(a.current_stock_base);
    case 'price-desc':
      return toNumber(b.selling_price_base) - toNumber(a.selling_price_base);
    case 'value-desc':
      return (
        toNumber(b.current_stock_base) * toNumber(b.cost_price_base) -
        toNumber(a.current_stock_base) * toNumber(a.cost_price_base)
      );
    default:
      return a.name.localeCompare(b.name);
  }
}
