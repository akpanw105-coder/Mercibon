'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { getSuppliersList, getSupplierSummaryStats } from '@/lib/suppliers-actions';
import type { SupplierListItem, SupplierSummaryStatsView } from '@/lib/suppliers-view';
import { SupplierSummaryCard } from '@/components/suppliers/supplier-summary-card';
import { SupplierFilter } from '@/components/suppliers/supplier-filter';
import { SupplierCard } from '@/components/suppliers/supplier-card';
import { SupplierTable } from '@/components/suppliers/supplier-table';
import { DashboardShell } from '@/components/layout/DashboardShell';
import { Plus, Truck, ShieldAlert, RefreshCw, ChevronLeft, ChevronRight } from 'lucide-react';

const PAGE_SIZE = 12;

export default function SuppliersPage() {
  const [suppliers, setSuppliers] = useState<SupplierListItem[]>([]);
  const [stats, setStats] = useState<SupplierSummaryStatsView | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  const [searchTerm, setSearchTerm] = useState('');
  const [paymentTerms, setPaymentTerms] = useState('');
  const [status, setStatus] = useState('');
  const [sortBy, setSortBy] = useState('name-asc');
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');
  const [currentPage, setCurrentPage] = useState(1);

  const loadData = async () => {
    setIsLoading(true);
    setLoadError('');

    const [listResult, statsResult] = await Promise.all([
      getSuppliersList({ page: 1, pageSize: 100 }),
      getSupplierSummaryStats(),
    ]);

    if (listResult.error) {
      setLoadError(listResult.error.message);
      setIsLoading(false);
      return;
    }

    setSuppliers(listResult.data.items);
    if (statsResult.error) {
      setLoadError(statsResult.error.message);
    } else {
      setStats(statsResult.data);
    }
    setIsLoading(false);
  };

  useEffect(() => {
    let mounted = true;
    (async () => {
      const [listResult, statsResult] = await Promise.all([
        getSuppliersList({ page: 1, pageSize: 100 }),
        getSupplierSummaryStats(),
      ]);
      if (!mounted) {
        return;
      }
      if (listResult.error) {
        setLoadError(listResult.error.message);
        setIsLoading(false);
        return;
      }
      setSuppliers(listResult.data.items);
      if (!statsResult.error) {
        setStats(statsResult.data);
      }
      setIsLoading(false);
    })();
    return () => {
      mounted = false;
    };
  }, []);

  // Filter & Sort Logic
  const filteredSuppliers = suppliers
    .filter((s) => {
      const matchesSearch =
        s.companyName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (s.contactPerson ?? '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (s.phone ?? '').includes(searchTerm) ||
        (s.email ?? '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        s.categoriesSupplied.some((cat) => cat.toLowerCase().includes(searchTerm.toLowerCase()));

      const matchesTerms = !paymentTerms || s.paymentTerms === paymentTerms;
      const matchesStatus = !status || s.status === status;

      return matchesSearch && matchesTerms && matchesStatus;
    })
    .sort((a, b) => {
      if (sortBy === 'name-asc') return a.companyName.localeCompare(b.companyName);
      if (sortBy === 'purchased-desc') return b.totalPurchasedValue - a.totalPurchasedValue;
      if (sortBy === 'payable-desc') return b.outstandingPayable - a.outstandingPayable;
      if (sortBy === 'recent')
        return new Date(b.lastDeliveryDate).getTime() - new Date(a.lastDeliveryDate).getTime();
      return 0;
    });

  // Pagination
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, paymentTerms, status, sortBy]);

  const pageCount = Math.max(1, Math.ceil(filteredSuppliers.length / PAGE_SIZE));
  const paginatedSuppliers = filteredSuppliers.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  );
  const pageStart = filteredSuppliers.length === 0 ? 0 : (currentPage - 1) * PAGE_SIZE + 1;
  const pageEnd = Math.min(currentPage * PAGE_SIZE, filteredSuppliers.length);

  const handleResetFilters = () => {
    setSearchTerm('');
    setPaymentTerms('');
    setStatus('');
    setSortBy('name-asc');
  };

  return (
    <DashboardShell pageTitle="Suppliers & Vendors Directory">
      <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto">
        {/* Top Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
              Supplier & Vendor Management
            </h1>
            <p className="text-xs font-semibold text-slate-500 mt-0.5">
              Manage manufacturers, regional depots, payment terms, delivery notes, and vendor payables.
            </p>
          </div>

          <Link
            href="/suppliers/new"
            className="w-full sm:w-auto px-4 py-2.5 bg-slate-900 hover:bg-emerald-600 text-white font-extrabold text-xs rounded-xl transition-all shadow-md flex items-center justify-center gap-2 uppercase tracking-wide shrink-0"
          >
            <Plus className="w-4 h-4 text-emerald-400" />
            <span>Register New Supplier</span>
          </Link>
        </div>

        {/* Top Summary Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <SupplierSummaryCard
            title="Active Suppliers"
            value={stats?.activeSuppliersCount ?? 0}
            subtitle="Major Manufacturers & Depots"
            iconType="suppliers"
          />

          <SupplierSummaryCard
            title="Supplied Commodities"
            value={stats?.totalProductsSupplied ?? 0}
            subtitle="Catalog Items on Contract"
            iconType="products"
          />

          <SupplierSummaryCard
            title="Outstanding Payables"
            value={`₦${((stats?.totalOutstandingPayables ?? 0) / 1000000).toFixed(2)}M`}
            subtitle="Pending vendor bills"
            iconType="payables"
            highlight
          />

          <SupplierSummaryCard
            title="Pending Purchase Orders"
            value={stats?.pendingPurchaseOrdersCount ?? 0}
            subtitle="In Transit / Awaiting Intake"
            iconType="pending"
          />
        </div>

        {/* Filter Bar */}
        <SupplierFilter
          searchTerm={searchTerm}
          onSearchChange={setSearchTerm}
          paymentTerms={paymentTerms}
          onPaymentTermsChange={setPaymentTerms}
          status={status}
          onStatusChange={setStatus}
          sortBy={sortBy}
          onSortChange={setSortBy}
          viewMode={viewMode}
          onViewModeChange={setViewMode}
          onReset={handleResetFilters}
        />

        {/* Content Views */}
        {isLoading ? (
          <div className="bg-white rounded-2xl p-12 text-center border border-slate-200/80 space-y-3">
            <div className="w-12 h-12 bg-slate-100 rounded-2xl animate-pulse mx-auto" />
            <h3 className="text-sm font-black text-slate-800">Loading Supplier Directory...</h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              Fetching the latest supplier accounts and payable summaries.
            </p>
          </div>
        ) : loadError ? (
          <div className="bg-white rounded-2xl p-12 text-center border border-slate-200/80 space-y-3">
            <ShieldAlert className="w-12 h-12 text-rose-300 mx-auto" />
            <h3 className="text-sm font-black text-slate-800">Could Not Load Suppliers</h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">{loadError}</p>
            <button
              onClick={loadData}
              className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-bold transition-colors inline-flex items-center gap-1.5"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Retry
            </button>
          </div>
        ) : filteredSuppliers.length === 0 ? (
          <div className="bg-white rounded-2xl p-12 text-center border border-slate-200/80 space-y-3">
            <Truck className="w-12 h-12 text-slate-300 mx-auto" />
            <h3 className="text-sm font-black text-slate-800">No Suppliers Found</h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              No supplier accounts match your search or filter options.
            </p>
            <button
              onClick={handleResetFilters}
              className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-bold transition-colors"
            >
              Reset All Filters
            </button>
          </div>
        ) : viewMode === 'grid' ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {paginatedSuppliers.map((s) => (
              <SupplierCard key={s.id} supplier={s} />
            ))}
          </div>
        ) : (
          <SupplierTable suppliers={paginatedSuppliers} />
        )}

        {/* Pagination */}
        {!isLoading && !loadError && filteredSuppliers.length > 0 && pageCount > 1 && (
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-white rounded-2xl px-4 py-3 border border-slate-200/80 shadow-sm">
            <span className="text-xs font-semibold text-slate-500">
              Showing{' '}
              <span className="font-extrabold text-slate-800">
                {pageStart}–{pageEnd}
              </span>{' '}
              of{' '}
              <span className="font-extrabold text-slate-800">
                {filteredSuppliers.length}
              </span>{' '}
              suppliers
            </span>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="p-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                title="Previous page"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>

              <span className="text-xs font-bold text-slate-700">
                Page {currentPage} of {pageCount}
              </span>

              <button
                type="button"
                onClick={() => setCurrentPage((p) => Math.min(pageCount, p + 1))}
                disabled={currentPage === pageCount}
                className="p-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                title="Next page"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>
    </DashboardShell>
  );
}
