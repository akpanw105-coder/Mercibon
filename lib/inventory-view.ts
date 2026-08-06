import type {
  ExpiringBatchRow,
  InventoryItemRow,
  InventoryMovementRow,
  InventorySortOption,
  InventorySummaryStats,
  InventoryStockStatus,
  ProductStockLookupRow,
  StockAdjustmentReason,
  StockMovementType,
} from '@/lib/repositories';
import { formatDate, formatDateTime } from '@/lib/utils/dates';

/**
 * Client-safe display views for the Inventory module.
 *
 * The typed repositories are server-only, so the server actions map raw rows
 * into these plain, serializable shapes. Inventory pages and components import
 * the types (and helpers) from here without pulling server code into the
 * browser bundle. Field names match the shapes the existing UI already renders.
 */

export type InventoryStockStatusView = InventoryStockStatus;

export type InventoryMovementTypeView =
  | 'Purchase Intake'
  | 'Sale'
  | 'Adjustment'
  | 'Damage Write-off'
  | 'Return';

export type InventoryMovementDirectionView = 'in' | 'out';

export interface InventorySellingUnitView {
  readonly unitName: string;
  readonly conversionFactor: number;
}

export interface InventoryItemView {
  readonly id: string;
  readonly name: string;
  readonly sku: string;
  readonly categoryId: string;
  readonly category: string;
  readonly brand: string | null;
  readonly baseUnit: string;
  readonly currentStock: number;
  readonly reorderLevel: number;
  readonly costPrice: number;
  readonly sellingPrice: number;
  readonly inventoryValue: number;
  readonly stockStatus: InventoryStockStatusView;
  readonly sellingUnits: InventorySellingUnitView[];
}

export interface InventoryMovementView {
  readonly id: string;
  readonly productId: string;
  readonly productName: string;
  readonly sku: string;
  readonly category: string;
  readonly baseUnit: string;
  readonly type: StockMovementType;
  readonly typeLabel: InventoryMovementTypeView;
  readonly direction: InventoryMovementDirectionView;
  readonly quantityDelta: number;
  readonly unitCost: number | null;
  readonly referenceType: string | null;
  readonly referenceId: string | null;
  readonly reasonCode: StockAdjustmentReason | null;
  readonly reason: string | null;
  readonly createdAt: string;
  readonly dateLabel: string;
}

export interface ExpiringBatchView {
  readonly id: string;
  readonly purchaseId: string;
  readonly productId: string;
  readonly productName: string;
  readonly sku: string;
  readonly baseUnit: string;
  readonly unitName: string;
  readonly batchNumber: string | null;
  readonly expiryDate: string;
  readonly expiryLabel: string;
  readonly quantityReceived: number;
  readonly unitCost: number;
  readonly daysToExpiry: number;
  readonly expired: boolean;
}

export interface InventorySummaryView extends InventorySummaryStats {}

export interface ProductStockLookupView {
  readonly product: InventoryItemView;
  readonly movementsCount: number;
  readonly totalIn: number;
  readonly totalOut: number;
  readonly lastMovement: InventoryMovementView | null;
}

export const STOCK_STATUS_OPTIONS: readonly InventoryStockStatusView[] = [
  'In Stock',
  'Low Stock',
  'Critical',
  'Out of Stock',
] as const;

export const STOCK_MOVEMENT_TYPE_OPTIONS: readonly StockMovementType[] = [
  'PURCHASE_INTAKE',
  'SALE',
  'ADJUSTMENT',
  'DAMAGE_WRITEOFF',
  'RETURN',
] as const;

export const INVENTORY_SORT_OPTIONS: readonly InventorySortOption[] = [
  'name-asc',
  'name-desc',
  'stock-asc',
  'stock-desc',
  'price-desc',
  'value-desc',
] as const;

/** Maps a stored movement-type code onto the UI label. */
export function toMovementTypeView(type: StockMovementType): InventoryMovementTypeView {
  switch (type) {
    case 'PURCHASE_INTAKE':
      return 'Purchase Intake';
    case 'SALE':
      return 'Sale';
    case 'ADJUSTMENT':
      return 'Adjustment';
    case 'DAMAGE_WRITEOFF':
      return 'Damage Write-off';
    case 'RETURN':
      return 'Return';
    default:
      return 'Adjustment';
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

/** Maps a product row into the stock-focused inventory item view. */
export function toInventoryItemView(item: InventoryItemRow): InventoryItemView {
  const currentStock = toNumber(item.current_stock_base);
  return {
    id: item.id,
    name: item.name,
    sku: item.code,
    categoryId: item.category_id,
    category: item.categories?.name ?? 'Uncategorized',
    brand: item.brand,
    baseUnit: item.base_unit,
    currentStock,
    reorderLevel: toNumber(item.reorder_level_base),
    costPrice: toNumber(item.cost_price_base),
    sellingPrice: toNumber(item.selling_price_base),
    inventoryValue: currentStock * toNumber(item.cost_price_base),
    stockStatus: classifyItemStockStatus(item),
    sellingUnits: (item.unit_conversions ?? []).map((unit) => ({
      unitName: unit.unit_name,
      conversionFactor: toNumber(unit.conversion_factor),
    })),
  };
}

/** Re-computes the stock status from the row so the view needs no server code. */
function classifyItemStockStatus(item: Pick<InventoryItemRow, 'current_stock_base' | 'reorder_level_base'>): InventoryStockStatus {
  const current = toNumber(item.current_stock_base);
  const reorder = toNumber(item.reorder_level_base);
  if (current <= 0) return 'Out of Stock';
  if (reorder > 0 && current <= reorder * 0.5) return 'Critical';
  if (reorder > 0 && current <= reorder) return 'Low Stock';
  return 'In Stock';
}

/** Maps a movement ledger row into the audit view the UI renders. */
export function toInventoryMovementView(movement: InventoryMovementRow): InventoryMovementView {
  const quantityDelta = toNumber(movement.quantity_delta_base);
  return {
    id: movement.id,
    productId: movement.product_id,
    productName: movement.products?.name ?? 'Unknown product',
    sku: movement.products?.code ?? '',
    category: movement.products?.categories?.name ?? 'Uncategorized',
    baseUnit: movement.products?.base_unit ?? 'Piece',
    type: movement.type,
    typeLabel: toMovementTypeView(movement.type),
    direction: quantityDelta >= 0 ? 'in' : 'out',
    quantityDelta,
    unitCost: movement.unit_cost_base === null ? null : toNumber(movement.unit_cost_base),
    referenceType: movement.reference_type ?? null,
    referenceId: movement.reference_id ?? null,
    reasonCode: movement.reason_code ?? null,
    reason: movement.reason ?? null,
    createdAt: movement.created_at,
    dateLabel: formatDateTime(new Date(movement.created_at)),
  };
}

/** Maps an expiring-batch row into the alert view. */
export function toExpiringBatchView(row: ExpiringBatchRow): ExpiringBatchView {
  return {
    id: row.id,
    purchaseId: row.purchase_id,
    productId: row.product_id,
    productName: row.productName,
    sku: row.sku,
    baseUnit: row.baseUnit,
    unitName: row.unitName,
    batchNumber: row.batchNumber,
    expiryDate: row.expiryDate,
    expiryLabel: toDisplayDate(row.expiryDate),
    quantityReceived: toNumber(row.quantityReceived),
    unitCost: toNumber(row.unitCost),
    daysToExpiry: row.daysToExpiry,
    expired: row.expired,
  };
}

/** Maps the repository's summary stats into the dashboard card values. */
export function toInventorySummaryView(stats: InventorySummaryStats): InventorySummaryView {
  return { ...stats };
}

/** Maps a stock-lookup row into the product stock detail view. */
export function toProductStockLookupView(lookup: ProductStockLookupRow): ProductStockLookupView {
  return {
    product: toInventoryItemView(lookup.product),
    movementsCount: lookup.movementsCount,
    totalIn: toNumber(lookup.totalIn),
    totalOut: toNumber(lookup.totalOut),
    lastMovement: lookup.lastMovement ? toInventoryMovementView(lookup.lastMovement) : null,
  };
}
