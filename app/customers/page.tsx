'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { getCustomersList, getCustomerSummaryStats } from '@/lib/customers-actions';
import type { CustomerListItem, CustomerSummaryStatsView } from '@/components/customers/customer-view';
import { CustomerSummaryCard } from '@/components/customers/customer-summary-card';
import { CustomerFilter } from '@/components/customers/customer-filter';
import { CustomerCard } from '@/components/customers/customer-card';
import { CustomerTable } from '@/components/customers/customer-table';
import { DashboardShell } from '@/components/layout/DashboardShell';
import { UserPlus, Users, ArrowUpRight, ShieldAlert, CreditCard, RefreshCw } from 'lucide-react';

export default function CustomersPage() {
  const [customers, setCustomers] = useState<CustomerListItem[]>([]);
  const [stats, setStats] = useState<CustomerSummaryStatsView | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  const [searchTerm, setSearchTerm] = useState('');
  const [customerType, setCustomerType] = useState('');
  const [status, setStatus] = useState('');
  const [sortBy, setSortBy] = useState('name-asc');
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');

  const loadData = async () => {
    setIsLoading(true);
    setLoadError('');

    const [listResult, statsResult] = await Promise.all([
      getCustomersList({ page: 1, pageSize: 100 }),
      getCustomerSummaryStats(),
    ]);

    if (listResult.error) {
      setLoadError(listResult.error.message);
      setIsLoading(false);
      return;
    }

    setCustomers(listResult.data.items);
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
        getCustomersList({ page: 1, pageSize: 100 }),
        getCustomerSummaryStats(),
      ]);
      if (!mounted) {
        return;
      }
      if (listResult.error) {
        setLoadError(listResult.error.message);
        setIsLoading(false);
        return;
      }
      setCustomers(listResult.data.items);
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
  const filteredCustomers = customers
    .filter((c) => {
      const matchesSearch =
        c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (c.businessName && c.businessName.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (c.phone ?? '').includes(searchTerm) ||
        (c.email ?? '').toLowerCase().includes(searchTerm.toLowerCase());

      const matchesType = !customerType || c.customerType === customerType;
      const matchesStatus = !status || c.status === status;

      return matchesSearch && matchesType && matchesStatus;
    })
    .sort((a, b) => {
      if (sortBy === 'name-asc') return a.name.localeCompare(b.name);
      if (sortBy === 'spent-desc') return b.totalSpentAmount - a.totalSpentAmount;
      if (sortBy === 'debt-desc') return b.outstandingBalance - a.outstandingBalance;
      if (sortBy === 'recent')
        return new Date(b.lastPurchaseDate).getTime() - new Date(a.lastPurchaseDate).getTime();
      return 0;
    });

  const handleResetFilters = () => {
    setSearchTerm('');
    setCustomerType('');
    setStatus('');
    setSortBy('name-asc');
  };

  return (
    <DashboardShell pageTitle="Customer & Debtor Directory">
      <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto">
        {/* Page Top Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
              Customer & Debtor Management
            </h1>
            <p className="text-xs font-semibold text-slate-500 mt-0.5">
              Track retail/wholesale accounts, store credit limits, receivables, and debtor aging.
            </p>
          </div>

          <Link
            href="/customers/new"
            className="w-full sm:w-auto px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs rounded-xl transition-all shadow-md flex items-center justify-center gap-2 uppercase tracking-wide shrink-0"
          >
            <UserPlus className="w-4 h-4" />
            <span>New Customer Account</span>
          </Link>
        </div>

        {/* Top Summary Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <CustomerSummaryCard
            title="Total Registered"
            value={stats?.totalCustomers ?? 0}
            subtitle={`${stats?.activeCustomers ?? 0} Active Buyers`}
            iconType="users"
            trend={
              (stats?.newThisMonth ?? 0) > 0 ? `+${stats?.newThisMonth ?? 0} this month` : undefined
            }
          />

          <CustomerSummaryCard
            title="Active Store Credit Accounts"
            value={stats?.creditCustomersCount ?? 0}
            subtitle={`₦${((stats?.totalCreditGranted ?? 0) / 1000000).toFixed(1)}M Approved Limit`}
            iconType="credit"
          />

          <CustomerSummaryCard
            title="Outstanding Receivables"
            value={`₦${((stats?.totalOutstandingReceivables ?? 0) / 1000000).toFixed(2)}M`}
            subtitle="Total customer debt owed"
            iconType="receivables"
            highlight
          />

          <CustomerSummaryCard
            title="Overdue Debtors"
            value={stats?.overdueDebtorsCount ?? 0}
            subtitle={`₦${((stats?.overdueTotalAmount ?? 0) / 1000000).toFixed(2)}M Past 30 Days`}
            iconType="overdue"
          />
        </div>

        {/* Filter Controls Bar */}
        <CustomerFilter
          searchTerm={searchTerm}
          onSearchChange={setSearchTerm}
          customerType={customerType}
          onCustomerTypeChange={setCustomerType}
          status={status}
          onStatusChange={setStatus}
          sortBy={sortBy}
          onSortChange={setSortBy}
          viewMode={viewMode}
          onViewModeChange={setViewMode}
          onReset={handleResetFilters}
        />

        {/* Content Views: Grid vs Table */}
        {isLoading ? (
          <div className="bg-white rounded-2xl p-12 text-center border border-slate-200/80 space-y-3">
            <div className="w-12 h-12 bg-slate-100 rounded-2xl animate-pulse mx-auto" />
            <h3 className="text-sm font-black text-slate-800">Loading Customer Directory...</h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              Fetching the latest customer accounts and debt summaries.
            </p>
          </div>
        ) : loadError ? (
          <div className="bg-white rounded-2xl p-12 text-center border border-slate-200/80 space-y-3">
            <ShieldAlert className="w-12 h-12 text-rose-300 mx-auto" />
            <h3 className="text-sm font-black text-slate-800">Could Not Load Customers</h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">{loadError}</p>
            <button
              onClick={loadData}
              className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-bold transition-colors inline-flex items-center gap-1.5"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Retry
            </button>
          </div>
        ) : filteredCustomers.length === 0 ? (
          <div className="bg-white rounded-2xl p-12 text-center border border-slate-200/80 space-y-3">
            <Users className="w-12 h-12 text-slate-300 mx-auto" />
            <h3 className="text-sm font-black text-slate-800">No Customers Found</h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              No customer profiles match your current filter criteria. Try clearing search keywords or resetting status filters.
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
            {filteredCustomers.map((c) => (
              <CustomerCard key={c.id} customer={c} />
            ))}
          </div>
        ) : (
          <CustomerTable customers={filteredCustomers} />
        )}
      </div>
    </DashboardShell>
  );
}
