import React from 'react';
import { Package, LayoutGrid, Warehouse } from 'lucide-react';
import { InventoryStatCard } from './inventory-stat-card';
import type { InventoryIntelligenceView } from '@/lib/inventory-intelligence';

function naira(value: number): string {
  return `₦${Math.round(value).toLocaleString()}`;
}

function bucketBarClass(status: string): string {
  switch (status) {
    case 'In Stock':
      return 'bg-emerald-500';
    case 'Low Stock':
      return 'bg-amber-500';
    case 'Critical':
      return 'bg-rose-500';
    default:
      return 'bg-slate-400';
  }
}

interface IntelligenceOverviewProps {
  intelligence: InventoryIntelligenceView;
}

/** Valuation KPIs, stock-health buckets and category value breakdown. */
export function IntelligenceOverview({ intelligence }: IntelligenceOverviewProps) {
  const { valuation, stockHealth, categoryBreakdown, turnover } = intelligence;
  const maxCategoryValue = Math.max(
    ...categoryBreakdown.map((category) => category.totalCostValue),
    0,
  );

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Inventory Intelligence
          </h2>
          <p className="text-[11px] text-slate-500">
            Valuation, stock health and category exposure
          </p>
        </div>
        {intelligence.warehouse.available ? null : (
          <span className="text-[10px] font-semibold text-slate-400 bg-slate-100 px-2.5 py-1 rounded-full inline-flex items-center gap-1">
            <Warehouse className="w-3 h-3" />
            Warehouse tracking not configured
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3 sm:gap-4">
        <InventoryStatCard
          title="Inventory Value"
          value={naira(valuation.costValue)}
          subtitle="At cost price"
          iconType="cost"
        />
        <InventoryStatCard
          title="Selling Value"
          value={naira(valuation.sellingValue)}
          subtitle="At retail price"
          iconType="value"
        />
        <InventoryStatCard
          title="Potential Profit"
          value={naira(valuation.potentialProfit)}
          subtitle="If all stock sold"
          iconType="profit"
        />
        <InventoryStatCard
          title="Profit Margin"
          value={`${valuation.profitMarginPercent.toFixed(1)}%`}
          subtitle="Over cost"
          iconType="margin"
        />
        <InventoryStatCard
          title="Stock Units"
          value={Math.round(valuation.stockUnits).toLocaleString()}
          subtitle="Across catalogue"
          iconType="units"
        />
        <InventoryStatCard
          title="Turnover"
          value={turnover.overallTurnover.toFixed(2)}
          subtitle={`Per ${turnover.periodDays} days`}
          iconType="turnover"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/80 shadow-sm space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-slate-900 tracking-tight flex items-center gap-2">
              <Package className="w-4 h-4 text-emerald-600" />
              Stock Health
            </h3>
            <span className="text-[10px] font-bold text-slate-400 bg-slate-100 px-2 py-0.5 rounded-full">
              {stockHealth.totalProducts} products ·{' '}
              {Math.round(stockHealth.totalStockUnits).toLocaleString()} units
            </span>
          </div>
          <div className="space-y-3">
            {stockHealth.buckets.map((bucket) => (
              <div key={bucket.status}>
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="font-bold text-slate-700">{bucket.status}</span>
                  <span className="font-semibold text-slate-400">
                    {bucket.count} · {bucket.percent.toFixed(0)}%
                  </span>
                </div>
                <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full ${bucketBarClass(bucket.status)}`}
                    style={{ width: `${bucket.percent}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/80 shadow-sm space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-slate-900 tracking-tight flex items-center gap-2">
              <LayoutGrid className="w-4 h-4 text-blue-600" />
              Category Value Breakdown
            </h3>
            <span className="text-[10px] font-bold text-slate-400 bg-slate-100 px-2 py-0.5 rounded-full">
              {categoryBreakdown.length} categories
            </span>
          </div>
          {categoryBreakdown.length === 0 ? (
            <p className="text-xs text-slate-500">No catalogued categories yet.</p>
          ) : (
            <div className="space-y-3">
              {categoryBreakdown.slice(0, 6).map((category) => (
                <div key={category.categoryId}>
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="font-bold text-slate-700 truncate">{category.category}</span>
                    <span className="font-semibold text-slate-400">
                      {naira(category.totalCostValue)}
                    </span>
                  </div>
                  <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full bg-blue-500"
                      style={{
                        width:
                          maxCategoryValue > 0
                            ? `${(category.totalCostValue / maxCategoryValue) * 100}%`
                            : '0%',
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
