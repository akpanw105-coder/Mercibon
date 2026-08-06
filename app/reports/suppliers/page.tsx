'use client';

import React, { useState, useMemo } from 'react';
import { ReportHeader } from '@/components/reports/report-header';
import { ReportFilter, FilterState } from '@/components/reports/report-filter';
import { ReportSummaryCard } from '@/components/reports/report-summary-card';
import { SupplierReportTable } from '@/components/reports/supplier-report-table';
import { EmptyReportState } from '@/components/reports/empty-report-state';
import { mockSupplierReports } from '@/lib/mock-reports-data';
import { Truck, Award, DollarSign, Building2 } from 'lucide-react';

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

export default function SupplierReportPage() {
  const [filters, setFilters] = useState<FilterState>(initialFilters);

  const handleFilterChange = (newFilters: Partial<FilterState>) => {
    setFilters((prev) => ({ ...prev, ...newFilters }));
  };

  const handleResetFilters = () => {
    setFilters(initialFilters);
  };

  const filteredSuppliers = useMemo(() => {
    return mockSupplierReports.filter((item) => {
      // Search
      if (
        filters.searchQuery &&
        !item.supplierName.toLowerCase().includes(filters.searchQuery.toLowerCase()) &&
        !item.contactPerson.toLowerCase().includes(filters.searchQuery.toLowerCase())
      ) {
        return false;
      }
      // Supplier select dropdown
      if (filters.supplier !== 'All' && item.supplierName !== filters.supplier) {
        return false;
      }
      return true;
    });
  }, [filters]);

  const totalPurchaseVolume = filteredSuppliers.reduce((acc, curr) => acc + curr.totalPurchaseAmount, 0);
  const totalPayables = filteredSuppliers.reduce((acc, curr) => acc + curr.outstandingBalance, 0);
  const totalOrders = filteredSuppliers.reduce((acc, curr) => acc + curr.totalOrders, 0);
  const avgDeliveryPerformance =
    filteredSuppliers.length > 0
      ? Math.round(
          filteredSuppliers.reduce((acc, curr) => acc + curr.deliveryPerformance, 0) /
            filteredSuppliers.length
        )
      : 0;

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto">
      <ReportHeader
        title="Supplier Performance & Payables Report"
        description="Vendor purchase volumes, outstanding supplier credit balances, and order delivery scores."
        currentTab="suppliers"
        backHref="/reports"
        reportNameForExport="Supplier Portfolio & Payables Report"
      />

      {/* Filter Bar */}
      <ReportFilter
        filters={filters}
        onFilterChange={handleFilterChange}
        onReset={handleResetFilters}
        showSupplier={true}
        showCategory={false}
        showPaymentMethod={false}
      />

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <ReportSummaryCard
          title="Total Procurement Volume"
          value={`₦${totalPurchaseVolume.toLocaleString()}`}
          subtitle="Cumulative PO Expenditure"
          icon={Truck}
          colorScheme="blue"
        />

        <ReportSummaryCard
          title="Outstanding Supplier Payables"
          value={`₦${totalPayables.toLocaleString()}`}
          subtitle="Pending Vendor Liabilities"
          icon={DollarSign}
          colorScheme="amber"
          trend={{ value: 'Payable in 30 Days', isNeutral: true }}
        />

        <ReportSummaryCard
          title="Total Purchase Orders"
          value={`${totalOrders} POs`}
          subtitle="Processed Goods Requisitions"
          icon={Building2}
          colorScheme="purple"
        />

        <ReportSummaryCard
          title="Avg Delivery Performance"
          value={`${avgDeliveryPerformance}%`}
          subtitle="On-Time Fulfillment Rating"
          icon={Award}
          colorScheme="emerald"
          trend={{ value: 'High Efficiency', isPositive: true }}
        />
      </div>

      {/* Main Table */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-extrabold text-slate-900">Supplier Ledger & Payables</h3>
          <span className="text-xs text-slate-500 font-medium">Showing {filteredSuppliers.length} Vendors</span>
        </div>

        {filteredSuppliers.length > 0 ? (
          <SupplierReportTable suppliers={filteredSuppliers} />
        ) : (
          <EmptyReportState onResetFilters={handleResetFilters} />
        )}
      </div>
    </div>
  );
}
