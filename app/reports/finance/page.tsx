'use client';

import React, { useState, useMemo } from 'react';
import { ReportHeader } from '@/components/reports/report-header';
import { ReportFilter, FilterState } from '@/components/reports/report-filter';
import { ReportSummaryCard } from '@/components/reports/report-summary-card';
import { FinanceReportTable } from '@/components/reports/finance-report-table';
import { EmptyReportState } from '@/components/reports/empty-report-state';
import { ChartCard } from '@/components/reports/chart-card';
import { mockFinanceReports } from '@/lib/mock-reports-data';
import { Receipt, DollarSign, Wallet, Building2, TrendingUp } from 'lucide-react';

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

export default function FinanceReportPage() {
  const [filters, setFilters] = useState<FilterState>(initialFilters);

  const handleFilterChange = (newFilters: Partial<FilterState>) => {
    setFilters((prev) => ({ ...prev, ...newFilters }));
  };

  const handleResetFilters = () => {
    setFilters(initialFilters);
  };

  const filteredFinancials = useMemo(() => {
    return mockFinanceReports.filter((item) => {
      if (
        filters.searchQuery &&
        !item.month.toLowerCase().includes(filters.searchQuery.toLowerCase())
      ) {
        return false;
      }
      return true;
    });
  }, [filters]);

  const totalSalesRevenue = filteredFinancials.reduce((acc, curr) => acc + curr.salesRevenue, 0);
  const totalCogs = filteredFinancials.reduce((acc, curr) => acc + curr.cogs, 0);
  const totalOpex = filteredFinancials.reduce((acc, curr) => acc + curr.operatingExpenses, 0);
  const totalNetProfit = filteredFinancials.reduce((acc, curr) => acc + curr.netProfit, 0);

  const monthlyNetProfitData = filteredFinancials.map((f) => ({
    label: f.month.split(' ')[0],
    value: f.netProfit,
    formattedValue: `₦${(f.netProfit / 1000000).toFixed(1)}M`,
    color: 'bg-emerald-600',
  }));

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto">
      <ReportHeader
        title="Finance & Profit & Loss Ledger Report"
        description="Comprehensive accounting ledger detailing total revenues, cost of goods sold, operating expenses, and net monthly profits."
        currentTab="finance"
        backHref="/reports"
        reportNameForExport="Financial Statement & P&L Ledger"
      />

      {/* Filter Bar */}
      <ReportFilter
        filters={filters}
        onFilterChange={handleFilterChange}
        onReset={handleResetFilters}
        showCategory={false}
        showPaymentMethod={false}
      />

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <ReportSummaryCard
          title="Total Gross Revenue"
          value={`₦${totalSalesRevenue.toLocaleString()}`}
          subtitle="Cumulative Sales Volume YTD"
          icon={TrendingUp}
          colorScheme="emerald"
        />

        <ReportSummaryCard
          title="Cost of Goods Sold (COGS)"
          value={`₦${totalCogs.toLocaleString()}`}
          subtitle="Direct Inventory Purchase Cost"
          icon={Receipt}
          colorScheme="rose"
        />

        <ReportSummaryCard
          title="Operating Expenses (OPEX)"
          value={`₦${totalOpex.toLocaleString()}`}
          subtitle="Payroll, Rent & Shop Utilities"
          icon={Wallet}
          colorScheme="amber"
        />

        <ReportSummaryCard
          title="Net Profit Surplus"
          value={`₦${totalNetProfit.toLocaleString()}`}
          subtitle="Net Profit After Operating Expenses"
          icon={DollarSign}
          colorScheme="purple"
          trend={{ value: 'Strong Positive Cash Flow', isPositive: true }}
        />
      </div>

      {/* Financial Table and Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-extrabold text-slate-900">Monthly Financial Statement Ledger</h3>
            <span className="text-xs text-slate-500 font-medium">Showing {filteredFinancials.length} Months</span>
          </div>

          {filteredFinancials.length > 0 ? (
            <FinanceReportTable financials={filteredFinancials} />
          ) : (
            <EmptyReportState onResetFilters={handleResetFilters} />
          )}
        </div>

        <div>
          <ChartCard
            title="Monthly Net Profit Growth"
            subtitle="Net Earnings In Millions (NGN ₦)"
            data={monthlyNetProfitData}
            chartType="bar"
          />
        </div>
      </div>
    </div>
  );
}
