import type {
  ExpiringBatchView,
  InventoryItemView,
  InventoryMovementTypeView,
  InventoryMovementView,
} from '@/lib/inventory-view';
import type {
  InventoryItemRow,
  InventoryMovementRow,
  InventoryStockStatus,
  OrphanedPurchaseItemRow,
  StockMovementType,
} from '@/lib/repositories';

/**
 * Module 5C — Inventory Workflow & Intelligence.
 *
 * Client-safe view models and pure computation helpers for inventory
 * analytics. All functions are deterministic given their inputs, so the same
 * logic can run on the server (server actions) or in the browser (offline
 * tools). The module never mutates stock — it only reads and summarises.
 */

export interface InventoryIntelligenceOptions {
  readonly movementWindowDays?: number;
  readonly deadStockDays?: number;
  readonly leadDays?: number;
  readonly safetyMultiple?: number;
  readonly overstockMultiple?: number;
  readonly fastMovingLimit?: number;
  readonly slowMovingLimit?: number;
  readonly deadStockLimit?: number;
  readonly overstockedLimit?: number;
  readonly reorderLimit?: number;
  readonly turnoverPeriodDays?: number;
  readonly turnoverLimit?: number;
  readonly dailyDays?: number;
}

export interface InventoryIntelligenceInput {
  readonly rawItems: InventoryItemRow[];
  readonly items: InventoryItemView[];
  readonly movements: InventoryMovementRow[];
  readonly orphans: OrphanedPurchaseItemRow[];
  readonly options: InventoryIntelligenceOptions;
}

// ---------------------------------------------------------------------------
// Valuation & stock health
// ---------------------------------------------------------------------------

export interface InventoryValuationView {
  readonly costValue: number;
  readonly sellingValue: number;
  readonly potentialProfit: number;
  readonly profitMarginPercent: number;
  readonly stockUnits: number;
}

export interface StockHealthBucketView {
  readonly status: InventoryStockStatus;
  readonly count: number;
  readonly percent: number;
}

export interface StockHealthView {
  readonly totalProducts: number;
  readonly totalStockUnits: number;
  readonly expiringSoonCount: number;
  readonly buckets: StockHealthBucketView[];
}

// ---------------------------------------------------------------------------
// Product velocity / risk
// ---------------------------------------------------------------------------

export interface ProductVelocityView {
  readonly productId: string;
  readonly productName: string;
  readonly sku: string;
  readonly category: string;
  readonly baseUnit: string;
  readonly currentStock: number;
  readonly reorderLevel: number;
  readonly totalIn: number;
  readonly totalOut: number;
  readonly netChange: number;
  readonly movementCount: number;
  readonly lastMovementAt: string | null;
  readonly windowDays: number;
  readonly avgDailyOut: number;
}

export interface DeadStockView {
  readonly productId: string;
  readonly productName: string;
  readonly sku: string;
  readonly category: string;
  readonly baseUnit: string;
  readonly currentStock: number;
  readonly lastMovementAt: string | null;
  readonly daysSinceLastMovement: number | null;
}

export interface OverstockedView extends ProductVelocityView {
  readonly excessQuantity: number;
  readonly overstockMultiple: number;
  readonly daysOfCover: number | null;
}

// ---------------------------------------------------------------------------
// Reorder intelligence
// ---------------------------------------------------------------------------

export type ReorderUrgencyLevel = 'critical' | 'high' | 'medium' | 'low';

export interface ReorderRecommendationView {
  readonly productId: string;
  readonly productName: string;
  readonly sku: string;
  readonly category: string;
  readonly baseUnit: string;
  readonly currentStock: number;
  readonly reorderLevel: number;
  readonly stockStatus: InventoryStockStatus;
  readonly avgDailyOut: number;
  readonly daysOfCover: number | null;
  readonly targetStock: number;
  readonly recommendedQuantity: number;
  readonly urgency: ReorderUrgencyLevel;
  readonly reason: string;
}

// ---------------------------------------------------------------------------
// Category & warehouse breakdowns
// ---------------------------------------------------------------------------

export interface CategoryBreakdownView {
  readonly categoryId: string;
  readonly category: string;
  productCount: number;
  totalStockUnits: number;
  totalCostValue: number;
  totalSellingValue: number;
  potentialProfit: number;
  percentOfStock: number;
}

export interface WarehouseLineView {
  readonly id: string;
  readonly name: string;
  readonly stockUnits: number;
  readonly inventoryValue: number;
}

export interface WarehouseSummaryView {
  readonly available: boolean;
  readonly warehouses: WarehouseLineView[];
}

// ---------------------------------------------------------------------------
// Audit / movement statistics
// ---------------------------------------------------------------------------

export interface MovementTypeBreakdownView {
  readonly type: StockMovementType;
  readonly label: InventoryMovementTypeView;
  readonly count: number;
  readonly totalIn: number;
  readonly totalOut: number;
  readonly netChange: number;
  readonly percentOfTotal: number;
}

export interface MovementStatisticsView {
  readonly totalMovements: number;
  readonly totalIn: number;
  readonly totalOut: number;
  readonly netChange: number;
  readonly windowDays: number | null;
  readonly byType: MovementTypeBreakdownView[];
}

export interface DailyMovementTotalsView {
  readonly dateKey: string;
  readonly label: string;
  readonly totalIn: number;
  readonly totalOut: number;
  readonly netChange: number;
  readonly count: number;
}

export interface MonthlyMovementTotalsView {
  readonly monthKey: string;
  readonly label: string;
  readonly totalIn: number;
  readonly totalOut: number;
  readonly netChange: number;
  readonly count: number;
}

export interface InventoryTurnoverProductView {
  readonly productId: string;
  readonly productName: string;
  readonly sku: string;
  readonly baseUnit: string;
  readonly totalOut: number;
  readonly estimatedAverageStock: number;
  readonly turnover: number;
}

export interface InventoryTurnoverView {
  readonly periodDays: number;
  readonly totalOut: number;
  readonly estimatedAverageStock: number;
  readonly overallTurnover: number;
  readonly products: InventoryTurnoverProductView[];
}

// ---------------------------------------------------------------------------
// Validation
// ---------------------------------------------------------------------------

export type ValidationIssueCategory =
  | 'negative-stock'
  | 'invalid-movement'
  | 'missing-product'
  | 'duplicate-reference'
  | 'product-without-category'
  | 'invalid-unit-conversion'
  | 'orphaned-record';

export interface ValidationIssueView {
  readonly category: ValidationIssueCategory;
  readonly severity: 'error' | 'warning';
  readonly message: string;
  readonly productId?: string;
  readonly productName?: string;
  readonly movementId?: string;
  readonly referenceType?: string;
  readonly referenceId?: string;
}

export interface InventoryValidationReportView {
  readonly generatedAt: string;
  readonly totals: Record<ValidationIssueCategory, number>;
  readonly errorCount: number;
  readonly warningCount: number;
  readonly issues: ValidationIssueView[];
}

// ---------------------------------------------------------------------------
// Combined intelligence package
// ---------------------------------------------------------------------------

export interface InventoryIntelligenceView {
  readonly generatedAt: string;
  readonly valuation: InventoryValuationView;
  readonly stockHealth: StockHealthView;
  readonly categoryBreakdown: CategoryBreakdownView[];
  readonly fastMoving: ProductVelocityView[];
  readonly slowMoving: ProductVelocityView[];
  readonly deadStock: DeadStockView[];
  readonly overstocked: OverstockedView[];
  readonly reorderRecommendations: ReorderRecommendationView[];
  readonly movementStatistics: MovementStatisticsView;
  readonly daily: DailyMovementTotalsView[];
  readonly turnover: InventoryTurnoverView;
  readonly warehouse: WarehouseSummaryView;
  readonly validation: InventoryValidationReportView;
}

// ---------------------------------------------------------------------------
// Internal helpers
// ---------------------------------------------------------------------------

function toNumber(value: unknown): number {
  const parsed = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

function toDateKey(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(
    date.getDate(),
  ).padStart(2, '0')}`;
}

function toMonthKey(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
}

function parseDayKey(key: string): Date {
  const [year, month, day] = key.split('-').map((part) => Number(part));
  return new Date(year, (month ?? 1) - 1, day ?? 1);
}

function monthLabel(monthKey: string): string {
  const date = new Date(Number(monthKey.slice(0, 4)), Number(monthKey.slice(5, 7)) - 1, 1);
  return date.toLocaleDateString(undefined, { year: 'numeric', month: 'short' });
}

interface ProductMovementAccumulator {
  totalIn: number;
  totalOut: number;
  count: number;
  lastAt: string | null;
  firstAt: string | null;
}

/** Groups the ledger into per-product in/out totals, optionally time-windowed. */
export function aggregateProductMovements(
  movements: InventoryMovementRow[],
  windowStartMs = -Infinity,
): Map<string, ProductMovementAccumulator> {
  const map = new Map<string, ProductMovementAccumulator>();
  for (const movement of movements) {
    const createdMs = new Date(movement.created_at).getTime();
    if (createdMs < windowStartMs) continue;
    let bucket = map.get(movement.product_id);
    if (!bucket) {
      bucket = {
        totalIn: 0,
        totalOut: 0,
        count: 0,
        lastAt: null,
        firstAt: null,
      };
      map.set(movement.product_id, bucket);
    }
    const delta = toNumber(movement.quantity_delta_base);
    if (delta >= 0) {
      bucket.totalIn += delta;
    } else {
      bucket.totalOut += Math.abs(delta);
    }
    bucket.count += 1;
    if (bucket.firstAt === null || createdMs < new Date(bucket.firstAt).getTime()) {
      bucket.firstAt = movement.created_at;
    }
    if (bucket.lastAt === null || createdMs > new Date(bucket.lastAt).getTime()) {
      bucket.lastAt = movement.created_at;
    }
  }
  return map;
}

// ---------------------------------------------------------------------------
// Valuation & stock health
// ---------------------------------------------------------------------------

export function computeInventoryValuation(items: InventoryItemView[]): InventoryValuationView {
  let stockUnits = 0;
  let costValue = 0;
  let sellingValue = 0;
  for (const item of items) {
    stockUnits += toNumber(item.currentStock);
    costValue += toNumber(item.currentStock) * toNumber(item.costPrice);
    sellingValue += toNumber(item.currentStock) * toNumber(item.sellingPrice);
  }
  const potentialProfit = sellingValue - costValue;
  return {
    costValue,
    sellingValue,
    potentialProfit,
    profitMarginPercent: costValue > 0 ? (potentialProfit / costValue) * 100 : 0,
    stockUnits,
  };
}

export function computeStockHealth(
  items: InventoryItemView[],
  expiringSoonCount = 0,
): StockHealthView {
  const statuses: InventoryStockStatus[] = ['In Stock', 'Low Stock', 'Critical', 'Out of Stock'];
  const counts = new Map<InventoryStockStatus, number>(statuses.map((status) => [status, 0]));
  let totalStockUnits = 0;
  for (const item of items) {
    counts.set(item.stockStatus, (counts.get(item.stockStatus) ?? 0) + 1);
    totalStockUnits += toNumber(item.currentStock);
  }
  const totalProducts = items.length;
  const buckets: StockHealthBucketView[] = statuses.map((status) => {
    const count = counts.get(status) ?? 0;
    return {
      status,
      count,
      percent: totalProducts > 0 ? (count / totalProducts) * 100 : 0,
    };
  });
  return { totalProducts, totalStockUnits, expiringSoonCount, buckets };
}

export function computeCategoryBreakdown(items: InventoryItemView[]): CategoryBreakdownView[] {
  const grouped = new Map<string, CategoryBreakdownView>();
  let totalStockUnits = 0;
  for (const item of items) {
    totalStockUnits += toNumber(item.currentStock);
    const key = item.categoryId;
    let bucket = grouped.get(key);
    if (!bucket) {
      bucket = {
        categoryId: key,
        category: item.category,
        productCount: 0,
        totalStockUnits: 0,
        totalCostValue: 0,
        totalSellingValue: 0,
        potentialProfit: 0,
        percentOfStock: 0,
      };
      grouped.set(key, bucket);
    }
    bucket.productCount += 1;
    bucket.totalStockUnits += toNumber(item.currentStock);
    bucket.totalCostValue += toNumber(item.currentStock) * toNumber(item.costPrice);
    bucket.totalSellingValue += toNumber(item.currentStock) * toNumber(item.sellingPrice);
  }
  const rows = [...grouped.values()].sort((a, b) => b.totalCostValue - a.totalCostValue);
  for (const row of rows) {
    row.potentialProfit = row.totalSellingValue - row.totalCostValue;
    row.percentOfStock = totalStockUnits > 0 ? (row.totalStockUnits / totalStockUnits) * 100 : 0;
  }
  return rows;
}

// ---------------------------------------------------------------------------
// Product velocity
// ---------------------------------------------------------------------------

function toVelocity(
  item: InventoryItemView,
  aggregate: ProductMovementAccumulator | undefined,
  windowDays: number,
): ProductVelocityView {
  const totalIn = aggregate?.totalIn ?? 0;
  const totalOut = aggregate?.totalOut ?? 0;
  return {
    productId: item.id,
    productName: item.name,
    sku: item.sku,
    category: item.category,
    baseUnit: item.baseUnit,
    currentStock: toNumber(item.currentStock),
    reorderLevel: toNumber(item.reorderLevel),
    totalIn,
    totalOut,
    netChange: totalIn - totalOut,
    movementCount: aggregate?.count ?? 0,
    lastMovementAt: aggregate?.lastAt ?? null,
    windowDays,
    avgDailyOut: windowDays > 0 ? totalOut / windowDays : 0,
  };
}

function windowStartMs(windowDays: number): number {
  const start = new Date();
  start.setDate(start.getDate() - Math.max(1, windowDays));
  return start.getTime();
}

export function computeProductVelocity(
  items: InventoryItemView[],
  movements: InventoryMovementRow[],
  windowDays = 90,
): ProductVelocityView[] {
  const aggregates = aggregateProductMovements(movements, windowStartMs(windowDays));
  return items
    .map((item) => toVelocity(item, aggregates.get(item.id), windowDays))
    .sort((a, b) => b.totalOut - a.totalOut);
}

export function computeFastMoving(
  items: InventoryItemView[],
  movements: InventoryMovementRow[],
  windowDays = 90,
  limit = 10,
): ProductVelocityView[] {
  return computeProductVelocity(items, movements, windowDays)
    .filter((velocity) => velocity.totalOut > 0)
    .slice(0, Math.max(1, limit));
}

export function computeSlowMoving(
  items: InventoryItemView[],
  movements: InventoryMovementRow[],
  windowDays = 90,
  limit = 10,
): ProductVelocityView[] {
  const windowStart = windowStartMs(windowDays);
  const aggregates = aggregateProductMovements(movements);
  return items
    .map((item) => {
      const aggregate = aggregates.get(item.id);
      return {
        ...toVelocity(item, aggregate, windowDays),
        hasRecentMovement:
          (aggregate?.lastAt ?? null) !== null &&
          new Date(aggregate?.lastAt ?? '').getTime() >= windowStart,
      };
    })
    .filter(
      (velocity) =>
        velocity.currentStock > 0 &&
        velocity.totalOut === 0 &&
        velocity.hasRecentMovement,
    )
    .sort((a, b) =>
      String(a.lastMovementAt ?? '').localeCompare(String(b.lastMovementAt ?? '')),
    )
    .slice(0, Math.max(1, limit));
}

export function computeDeadStock(
  items: InventoryItemView[],
  movements: InventoryMovementRow[],
  deadStockDays = 90,
  limit = 10,
): DeadStockView[] {
  const aggregates = aggregateProductMovements(movements);
  const cutoffMs = windowStartMs(deadStockDays);
  const rows: DeadStockView[] = [];
  for (const item of items) {
    if (toNumber(item.currentStock) <= 0) continue;
    const aggregate = aggregates.get(item.id);
    const lastAt = aggregate?.lastAt ?? null;
    const isDead =
      lastAt === null || new Date(lastAt).getTime() < cutoffMs;
    if (!isDead) continue;
    rows.push({
      productId: item.id,
      productName: item.name,
      sku: item.sku,
      category: item.category,
      baseUnit: item.baseUnit,
      currentStock: toNumber(item.currentStock),
      lastMovementAt: lastAt,
      daysSinceLastMovement:
        lastAt === null
          ? null
          : Math.max(0, Math.round((Date.now() - new Date(lastAt).getTime()) / 86_400_000)),
    });
  }
  rows.sort((a, b) => (b.daysSinceLastMovement ?? 0) - (a.daysSinceLastMovement ?? 0));
  return rows.slice(0, Math.max(1, limit));
}

export function computeOverstocked(
  items: InventoryItemView[],
  movements: InventoryMovementRow[],
  windowDays = 90,
  overstockMultiple = 3,
  limit = 10,
): OverstockedView[] {
  const windowStart = windowStartMs(windowDays);
  const aggregates = aggregateProductMovements(movements, windowStart);
  const rows: OverstockedView[] = [];
  for (const item of items) {
    const currentStock = toNumber(item.currentStock);
    const reorderLevel = toNumber(item.reorderLevel);
    if (currentStock <= 0 || reorderLevel <= 0) continue;
    const threshold = reorderLevel * overstockMultiple;
    if (currentStock <= threshold) continue;
    const aggregate = aggregates.get(item.id);
    const velocity = toVelocity(item, aggregate, windowDays);
    rows.push({
      ...velocity,
      excessQuantity: currentStock - threshold,
      overstockMultiple,
      daysOfCover: velocity.avgDailyOut > 0 ? currentStock / velocity.avgDailyOut : null,
    });
  }
  rows.sort((a, b) => b.excessQuantity - a.excessQuantity);
  return rows.slice(0, Math.max(1, limit));
}

// ---------------------------------------------------------------------------
// Reorder intelligence
// ---------------------------------------------------------------------------

const URGENCY_ORDER: Record<ReorderUrgencyLevel, number> = {
  critical: 0,
  high: 1,
  medium: 2,
  low: 3,
};

export function computeReorderRecommendations(
  items: InventoryItemView[],
  movements: InventoryMovementRow[],
  windowDays = 90,
  leadDays = 7,
  safetyMultiple = 1.5,
  limit = 20,
): ReorderRecommendationView[] {
  const windowStart = windowStartMs(windowDays);
  const aggregates = aggregateProductMovements(movements, windowStart);
  const recommendations: ReorderRecommendationView[] = [];

  for (const item of items) {
    const currentStock = toNumber(item.currentStock);
    const reorderLevel = toNumber(item.reorderLevel);
    const aggregate = aggregates.get(item.id);
    const totalOut = aggregate?.totalOut ?? 0;
    const avgDailyOut = windowDays > 0 ? totalOut / windowDays : 0;
    const daysOfCover = avgDailyOut > 0 ? currentStock / avgDailyOut : null;

    const targetStock = Math.ceil(
      Math.max(reorderLevel * safetyMultiple, avgDailyOut * leadDays),
    );
    const recommendedQuantity = Math.max(0, Math.ceil(targetStock - currentStock));

    let urgency: ReorderUrgencyLevel | null = null;
    if (currentStock <= 0) {
      urgency = 'critical';
    } else if (item.stockStatus === 'Critical') {
      urgency = 'high';
    } else if (item.stockStatus === 'Low Stock') {
      urgency = 'medium';
    } else if (daysOfCover !== null && daysOfCover < leadDays) {
      urgency = 'medium';
    } else if (recommendedQuantity > 0) {
      urgency = 'low';
    }

    if (urgency === null || recommendedQuantity <= 0) {
      continue;
    }

    const reasonParts: string[] = [];
    if (currentStock <= 0) {
      reasonParts.push(`Out of stock`);
    } else if (item.stockStatus === 'Critical' || item.stockStatus === 'Low Stock') {
      reasonParts.push(`Stock is at/below reorder level (${reorderLevel} ${item.baseUnit})`);
    }
    if (avgDailyOut > 0) {
      reasonParts.push(
        `Est. usage of ${avgDailyOut.toFixed(1)}/day over ${windowDays} days (${daysOfCover?.toFixed(0) ?? '∞'} days of cover)`,
      );
    } else {
      reasonParts.push(`No outflow in the last ${windowDays} days`);
    }
    reasonParts.push(
      `order ${recommendedQuantity} ${item.baseUnit}(s) to reach target ${targetStock}`,
    );

    recommendations.push({
      productId: item.id,
      productName: item.name,
      sku: item.sku,
      category: item.category,
      baseUnit: item.baseUnit,
      currentStock,
      reorderLevel,
      stockStatus: item.stockStatus,
      avgDailyOut,
      daysOfCover,
      targetStock,
      recommendedQuantity,
      urgency,
      reason: reasonParts.join('; '),
    });
  }

  recommendations.sort(
    (a, b) =>
      URGENCY_ORDER[a.urgency] - URGENCY_ORDER[b.urgency] ||
      b.recommendedQuantity - a.recommendedQuantity,
  );
  return recommendations.slice(0, Math.max(1, limit));
}

// ---------------------------------------------------------------------------
// Movement statistics / audit
// ---------------------------------------------------------------------------

export function computeMovementTypeBreakdown(
  movements: InventoryMovementRow[],
  windowDays: number | null = null,
): MovementTypeBreakdownView[] {
  const windowStart = windowDays === null ? -Infinity : windowStartMs(windowDays);
  const grouped = new Map<StockMovementType, { count: number; totalIn: number; totalOut: number }>();
  let total = 0;
  for (const movement of movements) {
    if (new Date(movement.created_at).getTime() < windowStart) continue;
    const delta = toNumber(movement.quantity_delta_base);
    const bucket = grouped.get(movement.type) ?? { count: 0, totalIn: 0, totalOut: 0 };
    bucket.count += 1;
    if (delta >= 0) bucket.totalIn += delta;
    else bucket.totalOut += Math.abs(delta);
    grouped.set(movement.type, bucket);
    total += 1;
  }
  return [...grouped.entries()]
    .map(([type, bucket]) => ({
      type,
      label: toMovementTypeLabel(type),
      count: bucket.count,
      totalIn: bucket.totalIn,
      totalOut: bucket.totalOut,
      netChange: bucket.totalIn - bucket.totalOut,
      percentOfTotal: total > 0 ? (bucket.count / total) * 100 : 0,
    }))
    .sort((a, b) => b.count - a.count);
}

export function computeMovementStatistics(
  movements: InventoryMovementRow[],
  windowDays: number | null = null,
): MovementStatisticsView {
  const windowStart = windowDays === null ? -Infinity : windowStartMs(windowDays);
  let totalMovements = 0;
  let totalIn = 0;
  let totalOut = 0;
  for (const movement of movements) {
    if (new Date(movement.created_at).getTime() < windowStart) continue;
    totalMovements += 1;
    const delta = toNumber(movement.quantity_delta_base);
    if (delta >= 0) totalIn += delta;
    else totalOut += Math.abs(delta);
  }
  return {
    totalMovements,
    totalIn,
    totalOut,
    netChange: totalIn - totalOut,
    windowDays,
    byType: computeMovementTypeBreakdown(movements, windowDays),
  };
}

export function computeDailyMovementTotals(
  movements: InventoryMovementRow[],
  days = 14,
): DailyMovementTotalsView[] {
  const safeDays = Math.min(Math.max(1, days), 90);
  const start = new Date();
  start.setDate(start.getDate() - (safeDays - 1));
  const buckets = new Map<string, { totalIn: number; totalOut: number; count: number }>();
  for (let i = 0; i < safeDays; i += 1) {
    const date = new Date(start);
    date.setDate(start.getDate() + i);
    buckets.set(toDateKey(date), { totalIn: 0, totalOut: 0, count: 0 });
  }
  for (const movement of movements) {
    const key = toDateKey(new Date(movement.created_at));
    const bucket = buckets.get(key);
    if (!bucket) continue;
    const delta = toNumber(movement.quantity_delta_base);
    if (delta >= 0) bucket.totalIn += delta;
    else bucket.totalOut += Math.abs(delta);
    bucket.count += 1;
  }
  return [...buckets.entries()].map(([dateKey, bucket]) => ({
    dateKey,
    label: parseDayKey(dateKey).toLocaleDateString(undefined, { day: '2-digit', month: 'short' }),
    totalIn: bucket.totalIn,
    totalOut: bucket.totalOut,
    netChange: bucket.totalIn - bucket.totalOut,
    count: bucket.count,
  }));
}

export function computeMonthlyMovementTotals(
  movements: InventoryMovementRow[],
  months = 12,
): MonthlyMovementTotalsView[] {
  const safeMonths = Math.min(Math.max(1, months), 60);
  const buckets = new Map<string, { totalIn: number; totalOut: number; count: number }>();
  const now = new Date();
  for (let i = safeMonths - 1; i >= 0; i -= 1) {
    const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
    buckets.set(toMonthKey(date), { totalIn: 0, totalOut: 0, count: 0 });
  }
  for (const movement of movements) {
    const key = toMonthKey(new Date(movement.created_at));
    const bucket = buckets.get(key);
    if (!bucket) continue;
    const delta = toNumber(movement.quantity_delta_base);
    if (delta >= 0) bucket.totalIn += delta;
    else bucket.totalOut += Math.abs(delta);
    bucket.count += 1;
  }
  return [...buckets.entries()].map(([monthKey, bucket]) => ({
    monthKey,
    label: monthLabel(monthKey),
    totalIn: bucket.totalIn,
    totalOut: bucket.totalOut,
    netChange: bucket.totalIn - bucket.totalOut,
    count: bucket.count,
  }));
}

export function computeInventoryTurnover(
  items: InventoryItemView[],
  movements: InventoryMovementRow[],
  periodDays = 30,
  limit = 20,
): InventoryTurnoverView {
  const windowStart = windowStartMs(periodDays);
  const aggregates = aggregateProductMovements(movements, windowStart);
  const products: InventoryTurnoverProductView[] = [];
  let totalOut = 0;
  let averageStockSum = 0;

  for (const item of items) {
    const aggregate = aggregates.get(item.id);
    const outflow = aggregate?.totalOut ?? 0;
    const inflow = aggregate?.totalIn ?? 0;
    const currentStock = toNumber(item.currentStock);
    const netChange = inflow - outflow;
    // Midpoint estimate: stock at period start ≈ current - netChange.
    const estimatedAverageStock = Math.max(0, currentStock - netChange / 2);
    const turnover = estimatedAverageStock > 0 ? outflow / estimatedAverageStock : 0;
    totalOut += outflow;
    averageStockSum += estimatedAverageStock;
    products.push({
      productId: item.id,
      productName: item.name,
      sku: item.sku,
      baseUnit: item.baseUnit,
      totalOut: outflow,
      estimatedAverageStock,
      turnover,
    });
  }

  products.sort((a, b) => b.turnover - a.turnover);
  return {
    periodDays,
    totalOut,
    estimatedAverageStock: averageStockSum,
    overallTurnover: averageStockSum > 0 ? totalOut / averageStockSum : 0,
    products: products.slice(0, Math.max(1, limit)),
  };
}

// ---------------------------------------------------------------------------
// Validation
// ---------------------------------------------------------------------------

const VALIDATION_CATEGORIES: readonly ValidationIssueCategory[] = [
  'negative-stock',
  'invalid-movement',
  'missing-product',
  'duplicate-reference',
  'product-without-category',
  'invalid-unit-conversion',
  'orphaned-record',
];

function emptyTotals(): Record<ValidationIssueCategory, number> {
  const totals = {} as Record<ValidationIssueCategory, number>;
  for (const category of VALIDATION_CATEGORIES) {
    totals[category] = 0;
  }
  return totals;
}

/**
 * Detects data-quality problems without repairing anything. Returns a report;
 * the caller decides how to surface it.
 */
export function runInventoryValidation(
  rawItems: InventoryItemRow[],
  movements: InventoryMovementRow[],
  orphans: OrphanedPurchaseItemRow[],
): InventoryValidationReportView {
  const issues: ValidationIssueView[] = [];
  const totals = emptyTotals();
  let errorCount = 0;
  let warningCount = 0;

  const push = (
    category: ValidationIssueCategory,
    severity: 'error' | 'warning',
    message: string,
    details: Partial<ValidationIssueView> = {},
  ) => {
    totals[category] += 1;
    if (severity === 'error') errorCount += 1;
    else warningCount += 1;
    issues.push({ category, severity, message, ...details });
  };

  for (const item of rawItems) {
    const stock = toNumber(item.current_stock_base);
    if (stock < 0) {
      push(
        'negative-stock',
        'error',
        `Product has negative stock of ${stock} ${item.base_unit}.`,
        { productId: item.id, productName: item.name },
      );
    }

    const hasCategory = item.categories !== null && item.categories !== undefined;
    if (!hasCategory) {
      push('product-without-category', 'warning', 'Product has no linked category.', {
        productId: item.id,
        productName: item.name,
      });
    }

    const units = item.unit_conversions ?? [];
    for (const unit of units) {
      if (toNumber(unit.conversion_factor) <= 0) {
        push(
          'invalid-unit-conversion',
          'warning',
          `Selling unit "${unit.unit_name}" has a non-positive conversion factor (${unit.conversion_factor}).`,
          { productId: item.id, productName: item.name },
        );
      }
      if (toNumber(unit.selling_price) < 0) {
        push(
          'invalid-unit-conversion',
          'warning',
          `Selling unit "${unit.unit_name}" has a negative price (₦${unit.selling_price}).`,
          { productId: item.id, productName: item.name },
        );
      }
    }
    if (units.length > 0) {
      const defaults = units.filter((unit) => unit.is_default_selling_unit);
      if (defaults.length === 0) {
        push(
          'invalid-unit-conversion',
          'warning',
          'Product has selling units but none marked as the default selling unit.',
          { productId: item.id, productName: item.name },
        );
      } else if (defaults.length > 1) {
        push(
          'invalid-unit-conversion',
          'warning',
          `Product has ${defaults.length} selling units marked as default (expected exactly 1).`,
          { productId: item.id, productName: item.name },
        );
      }
    }
  }

  for (const movement of movements) {
    if (toNumber(movement.quantity_delta_base) === 0) {
      push(
        'invalid-movement',
        'error',
        'Movement records a zero quantity change.',
        {
          movementId: movement.id,
          productId: movement.product_id,
          productName: movement.products?.name,
          referenceType: movement.reference_type ?? undefined,
          referenceId: movement.reference_id ?? undefined,
        },
      );
    }
    if (movement.unit_cost_base !== null && toNumber(movement.unit_cost_base) < 0) {
      push(
        'invalid-movement',
        'error',
        `Movement has a negative unit cost (₦${movement.unit_cost_base}).`,
        {
          movementId: movement.id,
          productId: movement.product_id,
          productName: movement.products?.name,
          referenceType: movement.reference_type ?? undefined,
          referenceId: movement.reference_id ?? undefined,
        },
      );
    }
    if (!movement.products) {
      push(
        'missing-product',
        'error',
        'Movement references a product that no longer exists.',
        {
          movementId: movement.id,
          productId: movement.product_id,
          referenceType: movement.reference_type ?? undefined,
          referenceId: movement.reference_id ?? undefined,
        },
      );
    }
  }

  const referenceGroups = new Map<string, InventoryMovementRow[]>();
  for (const movement of movements) {
    if (!movement.reference_type || !movement.reference_id) continue;
    const key = `${movement.reference_type}::${movement.reference_id}::${movement.product_id}`;
    const group = referenceGroups.get(key) ?? [];
    group.push(movement);
    referenceGroups.set(key, group);
  }
  for (const group of referenceGroups.values()) {
    if (group.length < 2) continue;
    for (const movement of group) {
      push(
        'duplicate-reference',
        'error',
        `Duplicate movement posted for reference ${movement.reference_type}/${movement.reference_id} (${group.length} entries for the same product).`,
        {
          movementId: movement.id,
          productId: movement.product_id,
          productName: movement.products?.name,
          referenceType: movement.reference_type ?? undefined,
          referenceId: movement.reference_id ?? undefined,
        },
      );
    }
  }

  for (const orphan of orphans) {
    push(
      'orphaned-record',
      'error',
      `Purchase line (${orphan.unit_name ?? 'unknown unit'}) references a product that no longer exists.`,
      { referenceType: 'purchase', referenceId: orphan.purchase_id },
    );
  }

  return {
    generatedAt: new Date().toISOString(),
    totals,
    errorCount,
    warningCount,
    issues,
  };
}

// ---------------------------------------------------------------------------
// Combined builder
// ---------------------------------------------------------------------------

function toMovementTypeLabel(type: StockMovementType): InventoryMovementTypeView {
  switch (type) {
    case 'PURCHASE_INTAKE':
      return 'Purchase Intake';
    case 'SALE':
      return 'Sale';
    case 'DAMAGE_WRITEOFF':
      return 'Damage Write-off';
    case 'RETURN':
      return 'Return';
    default:
      return 'Adjustment';
  }
}

export function buildInventoryIntelligence(
  input: InventoryIntelligenceInput,
): InventoryIntelligenceView {
  const { rawItems, items, movements, orphans, options } = input;
  const movementWindowDays = options.movementWindowDays ?? 90;
  const deadStockDays = options.deadStockDays ?? 90;
  const leadDays = options.leadDays ?? 7;
  const safetyMultiple = options.safetyMultiple ?? 1.5;
  const overstockMultiple = options.overstockMultiple ?? 3;
  const turnoverPeriodDays = options.turnoverPeriodDays ?? 30;

  return {
    generatedAt: new Date().toISOString(),
    valuation: computeInventoryValuation(items),
    stockHealth: computeStockHealth(items, 0),
    categoryBreakdown: computeCategoryBreakdown(items),
    fastMoving: computeFastMoving(items, movements, movementWindowDays, options.fastMovingLimit ?? 8),
    slowMoving: computeSlowMoving(items, movements, movementWindowDays, options.slowMovingLimit ?? 8),
    deadStock: computeDeadStock(items, movements, deadStockDays, options.deadStockLimit ?? 8),
    overstocked: computeOverstocked(
      items,
      movements,
      movementWindowDays,
      overstockMultiple,
      options.overstockedLimit ?? 8,
    ),
    reorderRecommendations: computeReorderRecommendations(
      items,
      movements,
      movementWindowDays,
      leadDays,
      safetyMultiple,
      options.reorderLimit ?? 20,
    ),
    movementStatistics: computeMovementStatistics(movements, movementWindowDays),
    daily: computeDailyMovementTotals(movements, options.dailyDays ?? 14),
    turnover: computeInventoryTurnover(items, movements, turnoverPeriodDays, options.turnoverLimit ?? 10),
    warehouse: {
      available: false,
      warehouses: [],
    },
    validation: runInventoryValidation(rawItems, movements, orphans),
  };
}

// ---------------------------------------------------------------------------
// CSV export (Module 5C)
// ---------------------------------------------------------------------------

export type InventoryExportKind =
  | 'inventory-list'
  | 'movements'
  | 'low-stock'
  | 'out-of-stock'
  | 'expiring';

export const INVENTORY_EXPORT_KINDS: readonly InventoryExportKind[] = [
  'inventory-list',
  'movements',
  'low-stock',
  'out-of-stock',
  'expiring',
] as const;

export interface InventoryExportFile {
  readonly kind: InventoryExportKind;
  readonly filename: string;
  readonly csv: string;
}

export type InventoryExportPayload =
  | { readonly kind: 'inventory-list' | 'low-stock' | 'out-of-stock'; readonly items: InventoryItemView[] }
  | { readonly kind: 'movements'; readonly movements: InventoryMovementView[] }
  | { readonly kind: 'expiring'; readonly batches: ExpiringBatchView[] };

function escapeCsvCell(value: unknown): string {
  return `"${String(value ?? '').replace(/"/g, '""')}"`;
}

function toCsv(header: readonly string[], rows: ReadonlyArray<readonly unknown[]>): string {
  return [header, ...rows]
    .map((row) => row.map(escapeCsvCell).join(','))
    .join('\n');
}

export function inventoryListToCsv(items: InventoryItemView[]): string {
  return toCsv(
    ['Name', 'SKU', 'Category', 'Base Unit', 'Current Stock', 'Reorder Level', 'Cost Price (₦)', 'Selling Price (₦)', 'Inventory Value (₦)', 'Status'],
    items.map((item) => [
      item.name,
      item.sku,
      item.category,
      item.baseUnit,
      item.currentStock,
      item.reorderLevel,
      item.costPrice,
      item.sellingPrice,
      item.inventoryValue,
      item.stockStatus,
    ]),
  );
}

export function movementsToCsv(movements: InventoryMovementView[]): string {
  return toCsv(
    ['Date & Time', 'Product', 'SKU', 'Category', 'Type', 'Direction', 'Quantity', 'Unit', 'Unit Cost (₦)', 'Reference', 'Reason'],
    movements.map((movement) => [
      movement.dateLabel,
      movement.productName,
      movement.sku,
      movement.category,
      movement.typeLabel,
      movement.direction,
      movement.quantityDelta,
      movement.baseUnit,
      movement.unitCost ?? '',
      movement.referenceId ?? '',
      movement.reason ?? '',
    ]),
  );
}

export function expiringToCsv(batches: ExpiringBatchView[]): string {
  return toCsv(
    ['Product', 'SKU', 'Unit', 'Batch Number', 'Expiry Date', 'Quantity Received', 'Unit Cost (₦)', 'Days to Expiry', 'Status'],
    batches.map((batch) => [
      batch.productName,
      batch.sku,
      batch.unitName,
      batch.batchNumber ?? '',
      batch.expiryDate,
      batch.quantityReceived,
      batch.unitCost,
      batch.daysToExpiry,
      batch.expired ? 'Expired' : 'Expiring',
    ]),
  );
}

/** Renders a full, ready-to-download CSV file for one of the five export kinds. */
export function buildInventoryExportFile(payload: InventoryExportPayload): InventoryExportFile {
  const dateStamp = new Date().toISOString().slice(0, 10);
  switch (payload.kind) {
    case 'inventory-list':
      return { kind: payload.kind, filename: `inventory-list-${dateStamp}.csv`, csv: inventoryListToCsv(payload.items) };
    case 'movements':
      return { kind: payload.kind, filename: `stock-movements-${dateStamp}.csv`, csv: movementsToCsv(payload.movements) };
    case 'low-stock':
      return { kind: payload.kind, filename: `low-stock-${dateStamp}.csv`, csv: inventoryListToCsv(payload.items) };
    case 'out-of-stock':
      return { kind: payload.kind, filename: `out-of-stock-${dateStamp}.csv`, csv: inventoryListToCsv(payload.items) };
    case 'expiring':
      return { kind: payload.kind, filename: `expiring-batches-${dateStamp}.csv`, csv: expiringToCsv(payload.batches) };
  }
}
