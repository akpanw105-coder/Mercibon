'use client';

import React, { useState, useMemo } from 'react';
import { ReportHeader } from '@/components/reports/report-header';
import { ReportFilter, FilterState } from '@/components/reports/report-filter';
import { ReportSummaryCard } from '@/components/reports/report-summary-card';
import { SalesReportTable } from '@/components/reports/sales-report-table';
import { EmptyReportState } from '@/components/reports/empty-report-state';
import { ChartCard } from '@/components/reports/chart-card';
import { mockSalesReports } from '@/lib/mock-reports-data';
import { TrendingUp, Receipt, CreditCard, Banknote, Store } from 'lucide-react';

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

export default function SalesReportPage() {
  const [filters, setFilters] = useState<FilterState>(initialFilters);

  const handleFilterChange = (newFilters: Partial<FilterState>) => {
    setFilters((prev) => ({ ...prev, ...newFilters }));
  };

  const handleResetFilters = () => {
    setFilters(initialFilters);
  };

  const filteredSales = useMemo(() => {
    return mockSalesReports.filter((item) => {
      // Search filter
      if (
        filters.searchQuery &&
        !item.invoiceNo.toLowerCase().includes(filters.searchQuery.toLowerCase()) &&
        !item.customerName.toLowerCase().includes(filters.searchQuery.toLowerCase())
      ) {
        return false;
      }
      // Payment method filter
      if (filters.paymentMethod !== 'All' && item.paymentMethod !== filters.paymentMethod) {
        return false;
      }
      // Customer type filter
      if (filters.customerType !== 'All' && item.customerType !== filters.customerType) {
        return false;
      }
      // Staff / Cashier filter
      if (filters.staff !== 'All' && item.cashier !== filters.staff) {
        return false;
      }
      // Status filter
      if (filters.status !== 'All' && item.status !== filters.status) {
        return false;
      }
      return true;
    });
  }, [filters]);

  const totalSalesVolume = filteredSales.reduce((acc, curr) => acc + curr.totalAmount, 0);
  const totalInvoices = filteredSales.length;
  const avgOrderValue = totalInvoices > 0 ? Math.round(totalSalesVolume / totalInvoices) : 0;
  const creditSalesVolume = filteredSales
    .filter((s) => s.paymentMethod === 'Store Credit')
    .reduce((acc, curr) => acc + curr.totalAmount, 0);

  // Payment Breakdown Chart Data
  const paymentMethodData = [
    {
      label: 'Bank Transfer',
      value: filteredSales
        .filter((s) => s.paymentMethod === 'Bank Transfer')
        .reduce((a, c) => a + c.totalAmount, 0),
      color: 'bg-blue-600',
    },
    {
      label: 'Cash',
      value: filteredSales
        .filter((s) => s.paymentMethod === 'Cash')
        .reduce((a, c) => a + c.totalAmount, 0),
      color: 'bg-emerald-600',
    },
    {
      label: 'POS Card',
      value: filteredSales
        .filter((s) => s.paymentMethod === 'POS Card')
        .reduce((a, c) => a + c.totalAmount, 0),
      color: 'bg-purple-600',
    },
    {
      label: 'Store Credit',
      value: creditSalesVolume,
      color: 'bg-amber-600',
    },
  ].map((p) => ({ ...p, formattedValue: `₦${p.value.toLocaleString()}` }));

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto">
      <ReportHeader
        title="Sales & Revenue Report"
        description="Detailed ledger of terminal checkout transactions, payment method breakdowns, and invoice receipts."
        currentTab="sales"
        backHref="/reports"
        reportNameForExport="Sales & Terminal Revenue Report"
      />

      {/* Filter Bar */}
      <ReportFilter
        filters={filters}
        onFilterChange={handleFilterChange}
        onReset={handleResetFilters}
        showPaymentMethod={true}
        showCustomerType={true}
        showStaff={true}
        showStatus={true}
      />

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <ReportSummaryCard
          title="Total Sales Revenue"
          value={`₦${totalSalesVolume.toLocaleString()}`}
          subtitle="Filtered Total Revenue"
          icon={TrendingUp}
          colorScheme="emerald"
          trend={{ value: `${totalInvoices} Receipts`, isPositive: true }}
        />

        <ReportSummaryCard
          title="Total Invoice Receipts"
          value={totalInvoices}
          subtitle="Processed Terminal Orders"
          icon={Receipt}
          colorScheme="blue"
        />

        <ReportSummaryCard
          title="Average Basket Size"
          value={`₦${avgOrderValue.toLocaleString()}`}
          subtitle="Revenue Per Customer Order"
          icon={CreditCard}
          colorScheme="purple"
        />

        <ReportSummaryCard
          title="Store Credit Sales"
          value={`₦${creditSalesVolume.toLocaleString()}`}
          subtitle="Pending Customer Settlements"
          icon={Store}
          colorScheme="amber"
        />
      </div>

      {/* Payment Channel Breakdown Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-extrabold text-slate-900">Sales Transactions Ledger</h3>
            <span className="text-xs text-slate-500 font-medium">Showing {filteredSales.length} Invoices</span>
          </div>

          {filteredSales.length > 0 ? (
            <SalesReportTable sales={filteredSales} />
          ) : (
            <EmptyReportState onResetFilters={handleResetFilters} />
          )}
        </div>

        <div>
          <ChartCard
            title="Revenue By Payment Channel"
            subtitle="Filtered Sales Amount Distribution"
            data={paymentMethodData}
            chartType="bar"
          />
        </div>
      </div>
    </div>
  );
}
