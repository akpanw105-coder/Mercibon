'use client';

import React, { useState } from 'react';
import { ReportHeader } from '@/components/reports/report-header';
import { ReportFilter, FilterState } from '@/components/reports/report-filter';
import { ReportSummaryCard } from '@/components/reports/report-summary-card';
import { ProfitAnalysisCard } from '@/components/reports/profit-analysis-card';
import { TopProductsCard } from '@/components/reports/top-products-card';
import { mockProfitabilityItems } from '@/lib/mock-reports-data';
import { DollarSign, Percent, TrendingUp, Award } from 'lucide-react';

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

export default function ProfitabilityReportPage() {
  const [filters, setFilters] = useState<FilterState>(initialFilters);

  const handleFilterChange = (newFilters: Partial<FilterState>) => {
    setFilters((prev) => ({ ...prev, ...newFilters }));
  };

  const handleResetFilters = () => {
    setFilters(initialFilters);
  };

  const totalGrossProfit = mockProfitabilityItems.reduce((acc, curr) => acc + curr.grossProfit, 0);
  const totalRevenue = mockProfitabilityItems.reduce((acc, curr) => acc + curr.totalRevenue, 0);
  const averageMargin = Math.round((totalGrossProfit / totalRevenue) * 1000) / 10;

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto">
      <ReportHeader
        title="Product Profitability & Margin Analysis"
        description="Detailed product markup breakdowns, gross margins per commodity, and highest profit generator leaderboards."
        currentTab="profitability"
        backHref="/reports"
        reportNameForExport="Product Profitability & Gross Margin Statement"
      />

      {/* Filter Bar */}
      <ReportFilter
        filters={filters}
        onFilterChange={handleFilterChange}
        onReset={handleResetFilters}
        showCategory={true}
        showPaymentMethod={false}
      />

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <ReportSummaryCard
          title="Total Gross Margin Profit"
          value={`₦${totalGrossProfit.toLocaleString()}`}
          subtitle="Gross Operating Revenue Minus COGS"
          icon={DollarSign}
          colorScheme="emerald"
        />

        <ReportSummaryCard
          title="Average Product Margin"
          value={`${averageMargin}%`}
          subtitle="Weighted Markup Percentage"
          icon={Percent}
          colorScheme="purple"
          trend={{ value: 'Target 20% Margin', isPositive: true }}
        />

        <ReportSummaryCard
          title="Top Profit Category"
          value="Grains & Rice"
          subtitle="₦4.6M Total Gross Profit Contribution"
          icon={Award}
          colorScheme="blue"
        />

        <ReportSummaryCard
          title="High Margin SKUs"
          value="4 Items"
          subtitle="Above 20.0% Profit Margin"
          icon={TrendingUp}
          colorScheme="amber"
        />
      </div>

      {/* Profit Analysis Detailed Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2">
          <ProfitAnalysisCard />
        </div>

        <div>
          <TopProductsCard />
        </div>
      </div>
    </div>
  );
}
