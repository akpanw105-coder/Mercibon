'use client';

import React, { useState, useMemo } from 'react';
import { ReportHeader } from '@/components/reports/report-header';
import { ReportFilter, FilterState } from '@/components/reports/report-filter';
import { ReportSummaryCard } from '@/components/reports/report-summary-card';
import { PurchaseReportTable } from '@/components/reports/purchase-report-table';
import { EmptyReportState } from '@/components/reports/empty-report-state';
import { mockPurchaseReports } from '@/lib/mock-reports-data';
import { ShoppingBag, Truck, FileCheck, Clock } from 'lucide-react';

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

export default function PurchaseReportPage() {
  const [filters, setFilters] = useState<FilterState>(initialFilters);

  const handleFilterChange = (newFilters: Partial<FilterState>) => {
    setFilters((prev) => ({ ...prev, ...newFilters }));
  };

  const handleResetFilters = () => {
    setFilters(initialFilters);
  };

  const filteredPurchases = useMemo(() => {
    return mockPurchaseReports.filter((item) => {
      // Search
      if (
        filters.searchQuery &&
        !item.poNumber.toLowerCase().includes(filters.searchQuery.toLowerCase()) &&
        !item.supplierName.toLowerCase().includes(filters.searchQuery.toLowerCase()) &&
        !(item.grnNumber && item.grnNumber.toLowerCase().includes(filters.searchQuery.toLowerCase()))
      ) {
        return false;
      }
      // Supplier
      if (filters.supplier !== 'All' && item.supplierName !== filters.supplier) {
        return false;
      }
      // Status
      if (filters.status !== 'All') {
        if (filters.status === 'Completed' && item.paymentStatus !== 'Paid') return false;
        if (filters.status === 'Pending' && item.paymentStatus !== 'Pending') return false;
      }
      return true;
    });
  }, [filters]);

  const totalProcurementCost = filteredPurchases.reduce((acc, curr) => acc + curr.totalCost, 0);
  const totalOrders = filteredPurchases.length;
  const receivedCount = filteredPurchases.filter((p) => p.deliveryStatus === 'Received').length;
  const inTransitCount = filteredPurchases.filter((p) => p.deliveryStatus === 'In Transit').length;

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto">
      <ReportHeader
        title="Purchase Orders & GRN Receiving Report"
        description="Procurement cost logs, Purchase Order (PO) statuses, Goods Received Notes (GRN), and stock intake schedules."
        currentTab="purchases"
        backHref="/reports"
        reportNameForExport="Procurement & Goods Received Report"
      />

      {/* Filter Bar */}
      <ReportFilter
        filters={filters}
        onFilterChange={handleFilterChange}
        onReset={handleResetFilters}
        showSupplier={true}
        showStatus={true}
        showCategory={false}
        showPaymentMethod={false}
      />

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <ReportSummaryCard
          title="Total Purchase Costs"
          value={`₦${totalProcurementCost.toLocaleString()}`}
          subtitle="Stock Requisition Expenditure"
          icon={ShoppingBag}
          colorScheme="slate"
        />

        <ReportSummaryCard
          title="Purchase Orders Logged"
          value={totalOrders}
          subtitle="Logged Vendor Requisitions"
          icon={FileCheck}
          colorScheme="blue"
        />

        <ReportSummaryCard
          title="Received Stock GRNs"
          value={receivedCount}
          subtitle="Inspected & Intake Completed"
          icon={Truck}
          colorScheme="emerald"
        />

        <ReportSummaryCard
          title="In Transit Deliveries"
          value={inTransitCount}
          subtitle="En-Route to Depot Warehouse"
          icon={Clock}
          colorScheme="amber"
        />
      </div>

      {/* Main Table */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-extrabold text-slate-900">Purchase Orders & GRN Intake Ledger</h3>
          <span className="text-xs text-slate-500 font-medium">Showing {filteredPurchases.length} Purchase Orders</span>
        </div>

        {filteredPurchases.length > 0 ? (
          <PurchaseReportTable purchases={filteredPurchases} />
        ) : (
          <EmptyReportState onResetFilters={handleResetFilters} />
        )}
      </div>
    </div>
  );
}
