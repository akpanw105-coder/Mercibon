'use client';

import React, { useState, useMemo } from 'react';
import { ReportHeader } from '@/components/reports/report-header';
import { ReportFilter, FilterState } from '@/components/reports/report-filter';
import { ReportSummaryCard } from '@/components/reports/report-summary-card';
import { InventoryReportTable } from '@/components/reports/inventory-report-table';
import { EmptyReportState } from '@/components/reports/empty-report-state';
import { ChartCard } from '@/components/reports/chart-card';
import { mockInventoryReports } from '@/lib/mock-reports-data';
import { Boxes, Package, AlertTriangle, CheckCircle2 } from 'lucide-react';

const initialFilters: FilterState = {
  searchQuery: '',
  category: 'All',
  paymentMethod: 'All',
  customerType: 'All',
  supplier: 'All',
  status: 'All',
  staff: 'All',
  datePreset: 'this_month',
};

export default function InventoryReportPage() {
  const [filters, setFilters] = useState<FilterState>(initialFilters);

  const handleFilterChange = (newFilters: Partial<FilterState>) => {
    setFilters((prev) => ({ ...prev, ...newFilters }));
  };

  const handleResetFilters = () => {
    setFilters(initialFilters);
  };

  const filteredInventory = useMemo(() => {
    return mockInventoryReports.filter((item) => {
      // Search
      if (
        filters.searchQuery &&
        !item.productName.toLowerCase().includes(filters.searchQuery.toLowerCase()) &&
        !item.sku.toLowerCase().includes(filters.searchQuery.toLowerCase())
      ) {
        return false;
      }
      // Category
      if (filters.category !== 'All' && item.category !== filters.category) {
        return false;
      }
      // Status
      if (filters.status !== 'All' && item.status !== filters.status) {
        return false;
      }
      return true;
    });
  }, [filters]);

  const totalValuation = filteredInventory.reduce((acc, curr) => acc + curr.totalValuation, 0);
  const totalSkus = filteredInventory.length;
  const lowStockItems = filteredInventory.filter((i) => i.status === 'Low Stock').length;
  const outOfStockItems = filteredInventory.filter((i) => i.status === 'Out of Stock').length;

  // Category valuation chart
  const categoryValuationData = [
    {
      label: 'Grains & Rice',
      value: filteredInventory
        .filter((i) => i.category === 'Grains & Rice')
        .reduce((a, c) => a + c.totalValuation, 0),
      color: 'bg-emerald-600',
    },
    {
      label: 'Edible Oils',
      value: filteredInventory
        .filter((i) => i.category === 'Edible Oils')
        .reduce((a, c) => a + c.totalValuation, 0),
      color: 'bg-amber-600',
    },
    {
      label: 'Seafood & Spices',
      value: filteredInventory
        .filter((i) => i.category === 'Seafood & Spices')
        .reduce((a, c) => a + c.totalValuation, 0),
      color: 'bg-purple-600',
    },
    {
      label: 'Poultry & Eggs',
      value: filteredInventory
        .filter((i) => i.category === 'Poultry & Eggs')
        .reduce((a, c) => a + c.totalValuation, 0),
      color: 'bg-blue-600',
    },
  ].map((c) => ({ ...c, formattedValue: `₦${c.value.toLocaleString()}` }));

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto">
      <ReportHeader
        title="Inventory Asset & Valuation Report"
        description="Physical stock asset ledger, category valuations, reorder alerts, and product turnover statistics."
        currentTab="inventory"
        backHref="/reports"
        reportNameForExport="Inventory Asset Valuation Report"
      />

      {/* Filter Bar */}
      <ReportFilter
        filters={filters}
        onFilterChange={handleFilterChange}
        onReset={handleResetFilters}
        showCategory={true}
        showStatus={true}
        showPaymentMethod={false}
      />

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <ReportSummaryCard
          title="Total Stock Valuation"
          value={`₦${totalValuation.toLocaleString()}`}
          subtitle="Inventory Asset Value at Cost"
          icon={Boxes}
          colorScheme="emerald"
        />

        <ReportSummaryCard
          title="Active Catalogue SKUs"
          value={totalSkus}
          subtitle="Tracked Stock Items"
          icon={Package}
          colorScheme="blue"
        />

        <ReportSummaryCard
          title="Low Stock Reorders"
          value={lowStockItems}
          subtitle="Below Safety Thresholds"
          icon={AlertTriangle}
          colorScheme="amber"
          trend={{ value: `${lowStockItems} Items`, isNeutral: true }}
        />

        <ReportSummaryCard
          title="Out of Stock Items"
          value={outOfStockItems}
          subtitle="Urgent Purchase PO Needed"
          icon={CheckCircle2}
          colorScheme="rose"
        />
      </div>

      {/* Inventory Table and Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-extrabold text-slate-900">Inventory Stock Valuation Ledger</h3>
            <span className="text-xs text-slate-500 font-medium">Showing {filteredInventory.length} Products</span>
          </div>

          {filteredInventory.length > 0 ? (
            <InventoryReportTable items={filteredInventory} />
          ) : (
            <EmptyReportState onResetFilters={handleResetFilters} />
          )}
        </div>

        <div>
          <ChartCard
            title="Valuation Share By Category"
            subtitle="Category Asset Breakdown"
            data={categoryValuationData}
            chartType="bar"
          />
        </div>
      </div>
    </div>
  );
}
