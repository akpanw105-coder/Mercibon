'use server';

import {
  CategoryRepository,
  InventoryRepository,
  ProductRepository,
  UnitConversionRepository,
  type CategoryRecord,
  type CategoryStatsRow,
  type InventoryStockStatus,
  type ProductRecord,
  type ProductStockStatus,
  type StockMovementType,
} from '@/lib/repositories';
import type { ProductView } from '@/components/inventory/product-view';
import { toProductView } from '@/components/inventory/product-view';
import {
  toExpiringBatchView,
  toInventoryItemView,
  toInventoryMovementView,
  toInventorySummaryView,
  toProductStockLookupView,
  type ExpiringBatchView,
  type InventoryItemView,
  type InventoryMovementView,
  type InventorySummaryView,
  type ProductStockLookupView,
  INVENTORY_SORT_OPTIONS,
  STOCK_MOVEMENT_TYPE_OPTIONS,
  STOCK_STATUS_OPTIONS,
} from '@/lib/inventory-view';
import {
  buildInventoryExportFile,
  buildInventoryIntelligence,
  INVENTORY_EXPORT_KINDS,
  type InventoryExportFile,
  type InventoryExportKind,
  type InventoryIntelligenceOptions,
  type InventoryIntelligenceView,
} from '@/lib/inventory-intelligence';
import { createClient } from '@/lib/supabase/server';
import { toPaginatedResult } from '@/lib/utils/pagination';
import type { PaginatedResult } from '@/lib/responses';
import {
  fail,
  ok,
  type ServiceResult,
} from '@/lib/responses';
import {
  ConflictError,
  ValidationError,
  isAppError,
  toAppError,
} from '@/lib/errors/app-error';
import {
  assertFiniteNumber,
  assertNonEmptyString,
  isNonNegativeNumber,
  isNonEmptyString,
  isOneOf,
  isUuid,
} from '@/lib/validators';

/**
 * Server Actions for Phase 16 — Products & Categories.
 *
 * Client pages and forms import these instead of talking to Supabase directly.
 * Input is validated here (never trust the browser) before any database write,
 * and every call returns a `ServiceResult` so the UI can render consistent
 * success/error feedback. All queries go through the repository layer, which
 * respects RLS and never exposes the service-role key.
 */

const PRODUCT_STOCK_STATUSES: readonly ProductStockStatus[] = [
  'In Stock',
  'Low Stock',
  'Critical',
  'Out of Stock',
] as const;

const PRODUCT_SORT_OPTIONS = [
  'name-asc',
  'name-desc',
  'stock-asc',
  'stock-desc',
  'price-desc',
] as const;

export interface ProductSellingUnitInput {
  readonly unit_name: string;
  readonly conversion_factor: number;
  readonly selling_price: number;
  readonly is_default_selling_unit: boolean;
}

export interface ProductFormInput {
  readonly name: string;
  readonly code: string;
  readonly categoryId: string;
  readonly brand: string;
  readonly description: string;
  readonly baseUnit: string;
  readonly costPrice: number;
  readonly sellingPrice: number;
  readonly openingQuantity: number;
  readonly reorderLevel: number;
  readonly supplier: string;
  readonly notes: string;
  readonly sellingUnits: ProductSellingUnitInput[];
}

export interface CategoryFormInput {
  readonly name: string;
  readonly description: string;
  readonly isActive: boolean;
}

export interface ProductListQuery {
  readonly page?: string | number | null;
  readonly pageSize?: string | number | null;
  readonly search?: string;
  readonly category?: string;
  readonly status?: string;
  readonly sortBy?: string;
}

type ServiceClient = Awaited<ReturnType<typeof createClient>>;

function repositories(client: ServiceClient) {
  return {
    inventory: new InventoryRepository(client),
    products: new ProductRepository(client),
    categories: new CategoryRepository(client),
    units: new UnitConversionRepository(client),
  };
}

function requireUuid(value: string, field: string): void {
  if (!isUuid(value)) {
    throw new ValidationError(`"${field}" is not a valid id.`);
  }
}

/** Maps a Postgres unique-violation (23505) onto a friendly conflict error. */
function toActionError(error: unknown, conflictMessage: string) {
  const appError = isAppError(error) ? error : toAppError(error);
  if (appError.cause && typeof appError.cause === 'object') {
    const cause = appError.cause as { code?: string };
    if (cause.code === '23505') {
      return new ConflictError(conflictMessage);
    }
  }
  return appError;
}

function validateProductInput(input: ProductFormInput): void {
  assertNonEmptyString(input.name, 'name');
  assertNonEmptyString(input.code, 'code');
  assertNonEmptyString(input.categoryId, 'categoryId');
  requireUuid(input.categoryId, 'categoryId');
  assertNonEmptyString(input.baseUnit, 'baseUnit');

  if (input.brand && input.brand.trim().length > 200) {
    throw new ValidationError('"brand" must be 200 characters or fewer.');
  }
  if (input.description && input.description.trim().length > 1000) {
    throw new ValidationError('"description" must be 1000 characters or fewer.');
  }

  assertFiniteNumber(input.costPrice, 'costPrice');
  if (!isNonNegativeNumber(input.costPrice)) {
    throw new ValidationError('"costPrice" must be zero or a positive number.');
  }
  assertFiniteNumber(input.sellingPrice, 'sellingPrice');
  if (input.sellingPrice <= 0) {
    throw new ValidationError('"sellingPrice" must be a positive number.');
  }
  assertFiniteNumber(input.openingQuantity, 'openingQuantity');
  if (!isNonNegativeNumber(input.openingQuantity)) {
    throw new ValidationError('"openingQuantity" must be zero or a positive number.');
  }
  assertFiniteNumber(input.reorderLevel, 'reorderLevel');
  if (!isNonNegativeNumber(input.reorderLevel)) {
    throw new ValidationError('"reorderLevel" must be zero or a positive number.');
  }

  if (input.supplier && input.supplier.trim().length > 200) {
    throw new ValidationError('"supplier" must be 200 characters or fewer.');
  }
  if (input.notes && input.notes.trim().length > 1000) {
    throw new ValidationError('"notes" must be 1000 characters or fewer.');
  }

  if (!Array.isArray(input.sellingUnits)) {
    throw new ValidationError('"sellingUnits" must be a list.');
  }
  if (input.sellingUnits.length === 0) {
    throw new ValidationError('Add at least one selling unit.');
  }
  input.sellingUnits.forEach((unit, index) => {
    const prefix = `sellingUnits[${index}]`;
    assertNonEmptyString(unit.unit_name, `${prefix}.unit_name`);
    assertFiniteNumber(unit.conversion_factor, `${prefix}.conversion_factor`);
    if (unit.conversion_factor <= 0) {
      throw new ValidationError(`${prefix}.conversion_factor must be a positive number.`);
    }
    assertFiniteNumber(unit.selling_price, `${prefix}.selling_price`);
    if (unit.selling_price <= 0) {
      throw new ValidationError(`${prefix}.selling_price must be a positive number.`);
    }
  });
}

function validateCategoryInput(input: CategoryFormInput): void {
  assertNonEmptyString(input.name, 'name');
  if (input.name.trim().length > 120) {
    throw new ValidationError('"name" must be 120 characters or fewer.');
  }
  if (input.description && input.description.trim().length > 500) {
    throw new ValidationError('"description" must be 500 characters or fewer.');
  }
}

/** Ensures the target category exists and is active before a product write. */
async function assertCategoryExists(
  client: ServiceClient,
  categoryId: string,
): Promise<ServiceResult<null>> {
  const { categories } = repositories(client);
  const result = await categories.getById(categoryId);
  if (result.error || !result.data || !result.data.is_active) {
    return fail(new ValidationError('Please select a valid category.'));
  }
  return ok(null);
}

export async function getProductList(
  query: ProductListQuery,
): Promise<ServiceResult<PaginatedResult<ProductView>>> {
  try {
    const page = Number(query.page ?? '') || 1;
    const pageSize = Math.min(Number(query.pageSize ?? '') || 20, 100);

    let status: ProductStockStatus | undefined;
    if (query.status) {
      if (!isOneOf(query.status, PRODUCT_STOCK_STATUSES)) {
        return fail(new ValidationError('Unknown stock status filter.'));
      }
      status = query.status;
    }

    let sortBy: (typeof PRODUCT_SORT_OPTIONS)[number] | undefined;
    if (query.sortBy) {
      if (!isOneOf(query.sortBy, PRODUCT_SORT_OPTIONS)) {
        return fail(new ValidationError('Unknown sort option.'));
      }
      sortBy = query.sortBy;
    }

    const client = await createClient();
    const { products } = repositories(client);
    const result = await products.search({
      page,
      pageSize,
      search: query.search || undefined,
      categoryName: query.category || undefined,
      status,
      sortBy,
    });

    if (result.error) {
      return fail(result.error);
    }
    const items = result.data.items.map(toProductView);
    return ok(toPaginatedResult(items, result.data.total, page, pageSize));
  } catch (error) {
    return fail(toAppError(error));
  }
}

export async function getProductDetail(id: string): Promise<ServiceResult<ProductView>> {
  try {
    if (!isUuid(id)) {
      return fail(new ValidationError('Invalid product id.'));
    }
    const client = await createClient();
    const { products } = repositories(client);
    const result = await products.getProductDetail(id);
    return result.error ? fail(result.error) : ok(toProductView(result.data));
  } catch (error) {
    return fail(toAppError(error));
  }
}

export async function createProduct(
  input: ProductFormInput,
): Promise<ServiceResult<ProductRecord>> {
  try {
    validateProductInput(input);

    const client = await createClient();
    const { products, units } = repositories(client);

    const categoryCheck = await assertCategoryExists(client, input.categoryId);
    if (categoryCheck.error) {
      return categoryCheck;
    }

    const result = await products.create({
      name: input.name.trim(),
      code: input.code.trim().toUpperCase(),
      category_id: input.categoryId,
      base_unit: input.baseUnit.trim(),
      cost_price_base: input.costPrice,
      selling_price_base: input.sellingPrice,
      current_stock_base: input.openingQuantity,
      reorder_level_base: input.reorderLevel,
      brand: input.brand.trim() || null,
      description: input.description.trim() || null,
      supplier: input.supplier.trim() || null,
      notes: input.notes.trim() || null,
    });

    if (result.error) {
      return fail(toActionError(result.error, 'A product with this SKU already exists.'));
    }

    const unitsResult = await units.replaceForProduct(
      result.data.id,
      input.sellingUnits.map((unit) => ({
        unit_name: unit.unit_name.trim(),
        conversion_factor: unit.conversion_factor,
        selling_price: unit.selling_price,
        is_default_selling_unit: unit.is_default_selling_unit,
      })),
    );

    if (unitsResult.error) {
      await products.delete(result.data.id);
      return fail(unitsResult.error);
    }

    return ok(result.data);
  } catch (error) {
    return fail(toAppError(error));
  }
}

export async function updateProduct(
  id: string,
  input: ProductFormInput,
): Promise<ServiceResult<ProductRecord>> {
  try {
    if (!isUuid(id)) {
      return fail(new ValidationError('Invalid product id.'));
    }
    validateProductInput(input);

    const client = await createClient();
    const { products, units } = repositories(client);

    const categoryCheck = await assertCategoryExists(client, input.categoryId);
    if (categoryCheck.error) {
      return categoryCheck;
    }

    const result = await products.update(id, {
      name: input.name.trim(),
      code: input.code.trim().toUpperCase(),
      category_id: input.categoryId,
      base_unit: input.baseUnit.trim(),
      cost_price_base: input.costPrice,
      selling_price_base: input.sellingPrice,
      reorder_level_base: input.reorderLevel,
      brand: input.brand.trim() || null,
      description: input.description.trim() || null,
      supplier: input.supplier.trim() || null,
      notes: input.notes.trim() || null,
    });

    if (result.error) {
      return fail(toActionError(result.error, 'A product with this SKU already exists.'));
    }

    const unitsResult = await units.replaceForProduct(
      id,
      input.sellingUnits.map((unit) => ({
        unit_name: unit.unit_name.trim(),
        conversion_factor: unit.conversion_factor,
        selling_price: unit.selling_price,
        is_default_selling_unit: unit.is_default_selling_unit,
      })),
    );

    if (unitsResult.error) {
      return fail(unitsResult.error);
    }

    return ok(result.data);
  } catch (error) {
    return fail(toAppError(error));
  }
}

export async function deleteProduct(id: string): Promise<ServiceResult<null>> {
  try {
    if (!isUuid(id)) {
      return fail(new ValidationError('Invalid product id.'));
    }
    const client = await createClient();
    const { products } = repositories(client);
    const result = await products.delete(id);
    return result.error ? fail(result.error) : ok(null);
  } catch (error) {
    return fail(toAppError(error));
  }
}

export async function getCategoryList(): Promise<ServiceResult<CategoryStatsRow[]>> {
  try {
    const client = await createClient();
    const { categories } = repositories(client);
    const result = await categories.listWithStats();
    return result.error ? fail(result.error) : ok(result.data);
  } catch (error) {
    return fail(toAppError(error));
  }
}

export async function getCategoryById(
  id: string,
): Promise<ServiceResult<CategoryRecord>> {
  try {
    if (!isUuid(id)) {
      return fail(new ValidationError('Invalid category id.'));
    }
    const client = await createClient();
    const { categories } = repositories(client);
    const result = await categories.getById(id);
    return result.error ? fail(result.error) : ok(result.data);
  } catch (error) {
    return fail(toAppError(error));
  }
}

export async function createCategory(
  input: CategoryFormInput,
): Promise<ServiceResult<CategoryRecord>> {
  try {
    validateCategoryInput(input);
    const client = await createClient();
    const { categories } = repositories(client);
    const result = await categories.create({
      name: input.name.trim(),
      description: input.description.trim() || null,
      is_active: input.isActive,
    });
    if (result.error) {
      return fail(toActionError(result.error, 'A category with this name already exists.'));
    }
    return ok(result.data);
  } catch (error) {
    return fail(toAppError(error));
  }
}

export async function updateCategory(
  id: string,
  input: CategoryFormInput,
): Promise<ServiceResult<CategoryRecord>> {
  try {
    if (!isUuid(id)) {
      return fail(new ValidationError('Invalid category id.'));
    }
    validateCategoryInput(input);
    const client = await createClient();
    const { categories } = repositories(client);
    const result = await categories.update(id, {
      name: input.name.trim(),
      description: input.description.trim() || null,
      is_active: input.isActive,
    });
    if (result.error) {
      return fail(toActionError(result.error, 'A category with this name already exists.'));
    }
    return ok(result.data);
  } catch (error) {
    return fail(toAppError(error));
  }
}

export async function deleteCategory(id: string): Promise<ServiceResult<null>> {
  try {
    if (!isUuid(id)) {
      return fail(new ValidationError('Invalid category id.'));
    }
    const client = await createClient();
    const { categories } = repositories(client);
    const result = await categories.delete(id);
    return result.error ? fail(result.error) : ok(null);
  } catch (error) {
    return fail(toAppError(error));
  }
}

// ---------------------------------------------------------------------------
// Inventory (Module 5A) — read-only stock queries.
// ---------------------------------------------------------------------------

export interface InventoryListQuery {
  readonly page?: string | number | null;
  readonly pageSize?: string | number | null;
  readonly search?: string;
  readonly categoryId?: string;
  readonly status?: string;
  readonly sortBy?: string;
}

export interface InventoryMovementQuery {
  readonly page?: string | number | null;
  readonly pageSize?: string | number | null;
  readonly productId?: string;
  readonly type?: string;
  readonly search?: string;
}

function parsePageSize(value: string | number | null | undefined): number {
  return Math.min(Number(value ?? '') || 20, 100);
}

function validateStockStatus(value: string | undefined): InventoryStockStatus | undefined {
  if (!value) {
    return undefined;
  }
  if (!isOneOf(value, STOCK_STATUS_OPTIONS)) {
    throw new ValidationError('Unknown stock status filter.');
  }
  return value;
}

function validateSortBy(value: string | undefined): (typeof INVENTORY_SORT_OPTIONS)[number] | undefined {
  if (!value) {
    return undefined;
  }
  if (!isOneOf(value, INVENTORY_SORT_OPTIONS)) {
    throw new ValidationError('Unknown sort option.');
  }
  return value;
}

function validateMovementType(value: string | undefined): StockMovementType | undefined {
  if (!value) {
    return undefined;
  }
  if (!isOneOf(value, STOCK_MOVEMENT_TYPE_OPTIONS)) {
    throw new ValidationError('Unknown movement type filter.');
  }
  return value;
}

async function loadMovementHistory(
  query: InventoryMovementQuery,
): Promise<ServiceResult<PaginatedResult<InventoryMovementView>>> {
  const page = Number(query.page ?? '') || 1;
  const pageSize = parsePageSize(query.pageSize);

  if (query.productId && !isUuid(query.productId)) {
    return fail(new ValidationError('Invalid product id.'));
  }

  const client = await createClient();
  const { inventory } = repositories(client);
  const result = await inventory.getMovementHistory({
    page,
    pageSize,
    productId: query.productId || undefined,
    type: validateMovementType(query.type) ?? '',
    search: query.search || undefined,
  });

  if (result.error) {
    return fail(result.error);
  }
  return ok(
    toPaginatedResult(
      result.data.items.map(toInventoryMovementView),
      result.data.total,
      page,
      pageSize,
    ),
  );
}

/** Paginated, searchable and filterable inventory item directory. */
export async function getInventoryList(
  query: InventoryListQuery,
): Promise<ServiceResult<PaginatedResult<InventoryItemView>>> {
  try {
    const page = Number(query.page ?? '') || 1;
    const pageSize = parsePageSize(query.pageSize);

    if (query.categoryId && !isUuid(query.categoryId)) {
      return fail(new ValidationError('Invalid category id.'));
    }

    const client = await createClient();
    const { inventory } = repositories(client);
    const result = await inventory.search({
      page,
      pageSize,
      search: query.search || undefined,
      categoryId: query.categoryId || undefined,
      status: validateStockStatus(query.status) ?? '',
      sortBy: validateSortBy(query.sortBy),
    });

    if (result.error) {
      return fail(result.error);
    }
    return ok(
      toPaginatedResult(
        result.data.items.map(toInventoryItemView),
        result.data.total,
        page,
        pageSize,
      ),
    );
  } catch (error) {
    return fail(toAppError(error));
  }
}

/** Dashboard statistics over the active catalogue and movement ledger. */
export async function getInventorySummary(): Promise<ServiceResult<InventorySummaryView>> {
  try {
    const client = await createClient();
    const { inventory } = repositories(client);
    const result = await inventory.getSummaryStats();
    return result.error ? fail(result.error) : ok(toInventorySummaryView(result.data));
  } catch (error) {
    return fail(toAppError(error));
  }
}

/** Returns a single inventory item (product + category + selling units). */
export async function getInventoryItem(id: string): Promise<ServiceResult<InventoryItemView>> {
  try {
    if (!isUuid(id)) {
      return fail(new ValidationError('Invalid inventory item id.'));
    }
    const client = await createClient();
    const { inventory } = repositories(client);
    const result = await inventory.getById(id);
    return result.error ? fail(result.error) : ok(toInventoryItemView(result.data));
  } catch (error) {
    return fail(toAppError(error));
  }
}

/** Paginated stock movement list (recent-first audit entries). */
export async function getInventoryMovements(
  query: InventoryMovementQuery = {},
): Promise<ServiceResult<PaginatedResult<InventoryMovementView>>> {
  try {
    return await loadMovementHistory(query);
  } catch (error) {
    return fail(toAppError(error));
  }
}

/** Full paginated inventory movement history with product/type/search filters. */
export async function getInventoryMovementHistory(
  query: InventoryMovementQuery = {},
): Promise<ServiceResult<PaginatedResult<InventoryMovementView>>> {
  try {
    return await loadMovementHistory(query);
  } catch (error) {
    return fail(toAppError(error));
  }
}

/** Products at or under their reorder point, worst-first. */
export async function getLowStockProducts(limit = 100): Promise<ServiceResult<InventoryItemView[]>> {
  try {
    const client = await createClient();
    const { inventory } = repositories(client);
    const result = await inventory.getLowStockProducts(limit);
    return result.error ? fail(result.error) : ok(result.data.map(toInventoryItemView));
  } catch (error) {
    return fail(toAppError(error));
  }
}

/** Products whose stock is fully exhausted. */
export async function getOutOfStockProducts(
  limit = 100,
): Promise<ServiceResult<InventoryItemView[]>> {
  try {
    const client = await createClient();
    const { inventory } = repositories(client);
    const result = await inventory.getOutOfStockProducts(limit);
    return result.error ? fail(result.error) : ok(result.data.map(toInventoryItemView));
  } catch (error) {
    return fail(toAppError(error));
  }
}

/** Received batches that are expired or expiring within `days` (default 30). */
export async function getExpiringProducts(
  days = 30,
  limit = 100,
): Promise<ServiceResult<ExpiringBatchView[]>> {
  try {
    const client = await createClient();
    const { inventory } = repositories(client);
    const result = await inventory.getExpiringBatches({ days, limit });
    return result.error ? fail(result.error) : ok(result.data.map(toExpiringBatchView));
  } catch (error) {
    return fail(toAppError(error));
  }
}

/** Stock position for a single product plus its movement summary. */
export async function getProductStock(
  productId: string,
): Promise<ServiceResult<ProductStockLookupView>> {
  try {
    if (!isUuid(productId)) {
      return fail(new ValidationError('Invalid product id.'));
    }
    const client = await createClient();
    const { inventory } = repositories(client);
    const result = await inventory.getProductStock(productId);
    return result.error ? fail(result.error) : ok(toProductStockLookupView(result.data));
  } catch (error) {
    return fail(toAppError(error));
  }
}

// ---------------------------------------------------------------------------
// Inventory Intelligence (Module 5C) — read-only analytics & export.
// ---------------------------------------------------------------------------

function clampOption(
  value: number | undefined,
  min: number,
  max: number,
  fallback: number,
): number {
  if (value === undefined || !Number.isFinite(value)) {
    return fallback;
  }
  return Math.min(Math.max(value, min), max);
}

/** Bounds user-supplied analytics options before they reach the builder. */
function sanitizeIntelligenceOptions(
  options: InventoryIntelligenceOptions,
): InventoryIntelligenceOptions {
  return {
    movementWindowDays: clampOption(options.movementWindowDays, 7, 365, 90),
    deadStockDays: clampOption(options.deadStockDays, 7, 365, 90),
    leadDays: clampOption(options.leadDays, 0, 90, 7),
    safetyMultiple: clampOption(options.safetyMultiple, 0.5, 10, 1.5),
    overstockMultiple: clampOption(options.overstockMultiple, 1, 20, 3),
    fastMovingLimit: clampOption(options.fastMovingLimit, 1, 100, 8),
    slowMovingLimit: clampOption(options.slowMovingLimit, 1, 100, 8),
    deadStockLimit: clampOption(options.deadStockLimit, 1, 100, 8),
    overstockedLimit: clampOption(options.overstockedLimit, 1, 100, 8),
    reorderLimit: clampOption(options.reorderLimit, 1, 200, 20),
    turnoverPeriodDays: clampOption(options.turnoverPeriodDays, 7, 365, 30),
    turnoverLimit: clampOption(options.turnoverLimit, 1, 100, 10),
    dailyDays: clampOption(options.dailyDays, 1, 90, 14),
  };
}

/**
 * Full analytics package for the inventory dashboard: valuation, stock health,
 * product velocity (fast/slow-moving, dead, overstocked), reorder
 * recommendations, movement statistics, turnover, warehouse summary and a
 * validation report. Read-only — never mutates stock.
 */
export async function getInventoryIntelligence(
  options: InventoryIntelligenceOptions = {},
): Promise<ServiceResult<InventoryIntelligenceView>> {
  try {
    const client = await createClient();
    const { inventory } = repositories(client);
    const [itemsResult, movementsResult, orphansResult] = await Promise.all([
      inventory.getAll(),
      inventory.getAllMovements(),
      inventory.getOrphanedPurchaseItems(),
    ]);
    if (itemsResult.error) return fail(itemsResult.error);
    if (movementsResult.error) return fail(movementsResult.error);
    if (orphansResult.error) return fail(orphansResult.error);
    return ok(
      buildInventoryIntelligence({
        rawItems: itemsResult.data,
        items: itemsResult.data.map(toInventoryItemView),
        movements: movementsResult.data,
        orphans: orphansResult.data,
        options: sanitizeIntelligenceOptions(options),
      }),
    );
  } catch (error) {
    return fail(toAppError(error));
  }
}

/** Renders a ready-to-download CSV file for one of the five export kinds. */
export async function exportInventoryData(
  kind: InventoryExportKind,
): Promise<ServiceResult<InventoryExportFile>> {
  try {
    if (!isOneOf(kind, INVENTORY_EXPORT_KINDS)) {
      return fail(new ValidationError('Unknown export type.'));
    }
    const client = await createClient();
    const { inventory } = repositories(client);

    if (kind === 'movements') {
      const result = await inventory.getAllMovements(1000);
      return result.error
        ? fail(result.error)
        : ok(buildInventoryExportFile({ kind, movements: result.data.map(toInventoryMovementView) }));
    }

    if (kind === 'expiring') {
      const result = await inventory.getExpiringBatches({ days: 365, limit: 1000 });
      return result.error
        ? fail(result.error)
        : ok(buildInventoryExportFile({ kind, batches: result.data.map(toExpiringBatchView) }));
    }

    const itemsResult =
      kind === 'low-stock'
        ? await inventory.getLowStockProducts(1000)
        : kind === 'out-of-stock'
          ? await inventory.getOutOfStockProducts(1000)
          : await inventory.getAll();

    if (itemsResult.error) return fail(itemsResult.error);
    return ok(buildInventoryExportFile({ kind, items: itemsResult.data.map(toInventoryItemView) }));
  } catch (error) {
    return fail(toAppError(error));
  }
}
