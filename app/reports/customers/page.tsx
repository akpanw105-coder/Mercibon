'use client';

import React, { useState, useMemo } from 'react';
import { ReportHeader } from '@/components/reports/report-header';
import { ReportFilter, FilterState } from '@/components/reports/report-filter';
import { ReportSummaryCard } from '@/components/reports/report-summary-card';
import { CustomerReportTable } from '@/components/reports/customer-report-table';
import { EmptyReportState } from '@/components/reports/empty-report-state';
import { TopCustomersCard } from '@/components/reports/top-customers-card';
import { mockCustomerReports } from '@/lib/mock-reports-data';
import { Users, CreditCard, Crown, Store } from 'lucide-react';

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

export default function CustomerReportPage() {
  const [filters, setFilters] = useState<FilterState>(initialFilters);

  const handleFilterChange = (newFilters: Partial<FilterState>) => {
    setFilters((prev) => ({ ...prev, ...newFilters }));
  };

  const handleResetFilters = () => {
    setFilters(initialFilters);
  };

  const filteredCustomers = useMemo(() => {
    return mockCustomerReports.filter((item) => {
      // Search
      if (
        filters.searchQuery &&
        !item.customerName.toLowerCase().includes(filters.searchQuery.toLowerCase()) &&
        !item.phone.includes(filters.searchQuery)
      ) {
        return false;
      }
      // Customer Type
      if (filters.customerType !== 'All' && item.type !== filters.customerType) {
        return false;
      }
      return true;
    });
  }, [filters]);

  const totalCustomerSales = filteredCustomers.reduce((acc, curr) => acc + curr.totalSpent, 0);
  const totalDebtorsBalance = filteredCustomers.reduce((acc, curr) => acc + curr.creditBalance, 0);
  const totalAccounts = filteredCustomers.length;
  const avgSpendPerCustomer = totalAccounts > 0 ? Math.round(totalCustomerSales / totalAccounts) : 0;

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto">
      <ReportHeader
        title="Customer Spenders & Debtors Report"
        description="Key account spend ranks, total order volumes, credit line balances, and customer settlement histories."
        currentTab="customers"
        backHref="/reports"
        reportNameForExport="Customer Accounts & Debtors Intelligence"
      />

      {/* Filter Bar */}
      <ReportFilter
        filters={filters}
        onFilterChange={handleFilterChange}
        onReset={handleResetFilters}
        showCustomerType={true}
        showCategory={false}
        showPaymentMethod={false}
      />

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <ReportSummaryCard
          title="Customer Total Purchase Volume"
          value={`₦${totalCustomerSales.toLocaleString()}`}
          subtitle="Cumulative Order Value"
          icon={Users}
          colorScheme="purple"
        />

        <ReportSummaryCard
          title="Outstanding Debtors Credit"
          value={`₦${totalDebtorsBalance.toLocaleString()}`}
          subtitle="Pending Customer Receivables"
          icon={CreditCard}
          colorScheme="amber"
          trend={{ value: 'Due in 14 days', isNeutral: true }}
        />

        <ReportSummaryCard
          title="Tracked Accounts Count"
          value={totalAccounts}
          subtitle="Wholesale & Retail Buyers"
          icon={Store}
          colorScheme="blue"
        />

        <ReportSummaryCard
          title="Average Spend Per Account"
          value={`₦${avgSpendPerCustomer.toLocaleString()}`}
          subtitle="Customer Lifetime Value"
          icon={Crown}
          colorScheme="emerald"
        />
      </div>

      {/* Main Table and Sidebar */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-extrabold text-slate-900">Customer Spend & Credit Ledger</h3>
            <span className="text-xs text-slate-500 font-medium">Showing {filteredCustomers.length} Accounts</span>
          </div>

          {filteredCustomers.length > 0 ? (
            <CustomerReportTable customers={filteredCustomers} />
          ) : (
            <EmptyReportState onResetFilters={handleResetFilters} />
          )}
        </div>

        <div>
          <TopCustomersCard />
        </div>
      </div>
    </div>
  );
}
