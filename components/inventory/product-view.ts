import type { ProductSearchRow, ProductStockStatus, ProductUnitRow } from '@/lib/repositories';
import { formatDate, formatDateTime, formatTime, isSameDay } from '@/lib/utils/dates';

/**
 * Client-safe display views for the product catalogue.
 *
 * The typed repositories are server-only, so the server actions map raw rows
 * into these plain, serializable shapes. Product/category components and pages
 * import the types (and helpers) from here without pulling server code into
 * the browser bundle.
 */

/** The 4 statuses computed from stock levels, plus the legacy mock status. */
export type ProductStockStatusView = ProductStockStatus | 'Reorder Soon';

export interface ProductSellingUnitView {
  readonly unitName: string;
  readonly conversionFactor: number;
  readonly sellingPrice: number;
  readonly isBaseUnit: boolean;
}

export interface ProductView {
  readonly id: string;
  readonly name: string;
  readonly sku: string;
  readonly categoryId: string;
  readonly category: string;
  readonly brand: string | null;
  readonly description: string | null;
  readonly baseUnit: string;
  readonly availableQuantity: number;
  readonly buyingPrice: number;
  readonly sellingPrice: number;
  readonly reorderLevel: number;
  readonly supplier: string | null;
  readonly lastUpdated: string | null;
  readonly imagePlaceholder: string;
  readonly sellingUnits: ProductSellingUnitView[];
  readonly notes: string | null;
  readonly inventoryValue: number;
  readonly stockStatus: ProductStockStatus;
}

/**
 * The subset of a product rendered by the table/card list views. Defined
 * structurally so both the mock data (used by the inventory dashboard, which
 * is out of scope) and the real `ProductView` satisfy it.
 */
export interface ProductListItem {
  readonly id: string;
  readonly name: string;
  readonly sku: string;
  readonly category: string;
  readonly brand: string | null;
  readonly description: string | null;
  readonly baseUnit: string;
  readonly availableQuantity: number;
  readonly buyingPrice: number;
  readonly sellingPrice: number;
  readonly reorderLevel: number;
  readonly stockStatus: ProductStockStatusView;
  readonly imagePlaceholder: string;
  readonly sellingUnits: readonly { readonly unitName: string }[];
  readonly inventoryValue: number;
}

const IMAGE_PLACEHOLDER = '📦';

/** Stock-status classification shared with the server (kept client-safe). */
export function classifyStockStatus(product: {
  readonly current_stock_base: number;
  readonly reorder_level_base: number;
}): ProductStockStatus {
  const current = product.current_stock_base;
  const reorder = product.reorder_level_base;
  if (current <= 0) return 'Out of Stock';
  if (reorder > 0 && current <= reorder * 0.5) return 'Critical';
  if (reorder > 0 && current <= reorder) return 'Low Stock';
  return 'In Stock';
}

export function toProductSellingUnits(units: readonly ProductUnitRow[]): ProductSellingUnitView[] {
  return units.map((unit) => ({
    unitName: unit.unit_name,
    conversionFactor: unit.conversion_factor,
    sellingPrice: unit.selling_price,
    isBaseUnit: unit.is_default_selling_unit,
  }));
}

function toRelativeUpdatedAt(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return formatDate(value);
  }
  if (isSameDay(date, new Date())) {
    return `Today, ${formatTime(date)}`;
  }
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  if (isSameDay(date, yesterday)) {
    return `Yesterday, ${formatTime(date)}`;
  }
  return formatDateTime(date);
}

/** Maps a joined product row into the display shape the UI renders. */
export function toProductView(product: ProductSearchRow): ProductView {
  const availableQuantity = product.current_stock_base;
  return {
    id: product.id,
    name: product.name,
    sku: product.code,
    categoryId: product.category_id,
    category: product.categories?.name ?? 'Uncategorized',
    brand: product.brand,
    description: product.description,
    baseUnit: product.base_unit,
    availableQuantity,
    buyingPrice: product.cost_price_base,
    sellingPrice: product.selling_price_base,
    reorderLevel: product.reorder_level_base,
    supplier: product.supplier,
    lastUpdated: toRelativeUpdatedAt(product.updated_at),
    imagePlaceholder: IMAGE_PLACEHOLDER,
    sellingUnits: toProductSellingUnits(product.unit_conversions ?? []),
    notes: product.notes,
    inventoryValue: availableQuantity * product.cost_price_base,
    stockStatus: classifyStockStatus(product),
  };
}
