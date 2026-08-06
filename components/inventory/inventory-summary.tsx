import React from 'react';
import { InventoryStatCard } from './inventory-stat-card';
import type { ProductListItem } from './product-view';

interface InventorySummaryProps {
  products: ProductListItem[];
  totalProducts: number;
  categoryCount: number;
}

export function InventorySummary({
  products,
  totalProducts,
  categoryCount,
}: InventorySummaryProps) {
  const totalValuation = products.reduce((sum, p) => sum + p.inventoryValue, 0);
  const lowStockCount = products.filter(
    (p) => p.stockStatus === 'Low Stock' || p.stockStatus === 'Critical',
  ).length;
  const outOfStockCount = products.filter((p) => p.stockStatus === 'Out of Stock').length;
  const nearReorderCount = products.filter(
    (p) => p.availableQuantity > 0 && p.availableQuantity <= p.reorderLevel + 5,
  ).length;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 sm:gap-4">
      <InventoryStatCard
        title="Total Products"
        value={totalProducts}
        subtitle="Catalog items registered"
        iconType="total"
      />

      <InventoryStatCard
        title="Inventory Valuation"
        value={`₦${totalValuation.toLocaleString()}`}
        subtitle="Weighted Average Cost"
        iconType="value"
      />

      <InventoryStatCard
        title="Low Stock Alert"
        value={`${lowStockCount} Items`}
        subtitle="Below reorder threshold"
        iconType="lowstock"
      />

      <InventoryStatCard
        title="Out of Stock"
        value={`${outOfStockCount} Items`}
        subtitle="Zero physical stock"
        iconType="out"
      />

      <InventoryStatCard
        title="Near Reorder"
        value={`${nearReorderCount} Items`}
        subtitle="Within 5 units of limit"
        iconType="units"
      />

      <InventoryStatCard
        title="Categories"
        value={`${categoryCount} Types`}
        subtitle="Staples & provisions"
        iconType="categories"
      />
    </div>
  );
}
