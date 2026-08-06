'use client';

import React, { useEffect, useState } from 'react';
import { getCashbook } from '@/lib/finance-actions';
import { FinanceHeader } from '@/components/finance/finance-header';
import { CashSummaryCard } from '@/components/finance/cash-summary-card';
import { CashbookTable } from '@/components/finance/cashbook-table';
import { FinanceSummaryCard } from '@/components/finance/finance-summary-card';
import type { CashbookEntryView, CashbookView } from '@/lib/finance-view';
import {
  ArrowDownLeft,
  ArrowUpRight,
  Search,
  Loader2,
  AlertTriangle,
  RotateCcw,
} from 'lucide-react';

function toLocalDateKey(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(
    date.getDate(),
  ).padStart(2, '0')}`;
}

export default function ShopCashbookPage() {
  const [filterType, setFilterType] = useState<'ALL' | 'IN' | 'OUT'>('ALL');
  const [searchTerm, setSearchTerm] = useState('');
  const [data, setData] = useState<CashbookView | null>(null);
  const [todayData, setTodayData] = useState<CashbookView | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  const load = async () => {
    setLoading(true);
    setLoadError('');
    const today = toLocalDateKey(new Date());

    const [ledgerResult, todayResult] = await Promise.all([
      getCashbook({ pageSize: 100, sortBy: 'recent' }),
      getCashbook({ fromDate: today, pageSize: 100, sortBy: 'recent' }),
    ]);

    if (ledgerResult.error) {
      setLoadError(ledgerResult.error.message);
      setLoading(false);
      return;
    }
    setData(ledgerResult.data);
    setTodayData(todayResult.error ? null : todayResult.data);
    setLoading(false);
  };

  useEffect(() => {
    void load();
  }, []);

  const items = data?.items ?? [];
  const filteredTx = items.filter((tx) => {
    const matchesSearch =
      (tx.referenceId ?? '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (tx.description ?? '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (tx.category ?? '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (tx.loggedByStaffId ?? '').toLowerCase().includes(searchTerm.toLowerCase());

    const matchesType =
      filterType === 'ALL' ||
      (filterType === 'IN' && tx.signedAmount >= 0) ||
      (filterType === 'OUT' && tx.signedAmount < 0);

    return matchesSearch && matchesType;
  });

  const todayItems: CashbookEntryView[] = todayData?.items ?? [];
  const totalCashIn = todayItems
    .filter((t) => t.signedAmount >= 0)
    .reduce((acc, t) => acc + t.signedAmount, 0);
  const totalCashOut = todayItems
    .filter((t) => t.signedAmount < 0)
    .reduce((acc, t) => acc + Math.abs(t.signedAmount), 0);

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
      <FinanceHeader
        title="Shop Cashbook Ledger"
        description="Daily cash vault log, physical counter sales intake, and petty cash disbursements for Mercibon Ventures."
        currentTab="cashbook"
      />

      {/* Loading state */}
      {loading && (
        <div className="flex items-center justify-center py-16">
          <Loader2 className="animate-spin text-emerald-600" size={28} />
        </div>
      )}

      {/* Error state */}
      {!loading && loadError && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-bold flex items-center justify-between gap-3">
          <span className="flex items-center gap-2">
            <AlertTriangle size={16} /> Failed to load the cashbook: {loadError}
          </span>
          <button
            onClick={load}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-600 text-white hover:bg-rose-700 transition-colors"
          >
            <RotateCcw size={13} /> Retry
          </button>
        </div>
      )}

      {/* Content */}
      {!loading && !loadError && data && (
        <>
          {/* Main Cash Vault Hero Card */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-6">
              <CashSummaryCard
                cashAvailable={data.closingBalance}
                cashInToday={totalCashIn}
                cashOutToday={totalCashOut}
                openingBalance={todayData?.openingBalance ?? data.openingBalance}
              />
            </div>

            <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FinanceSummaryCard
                title="Total Daily Cash In"
                value={`+₦${totalCashIn.toLocaleString()}`}
                subtitle="Counter sales & debtor recoveries"
                icon={ArrowDownLeft}
                variant="emerald"
              />
              <FinanceSummaryCard
                title="Total Daily Cash Out"
                value={`-₦${totalCashOut.toLocaleString()}`}
                subtitle="Petty cash & labor disbursements"
                icon={ArrowUpRight}
                variant="rose"
              />
            </div>
          </div>

          {/* Filter and Search Bar */}
          <div className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-sm space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="relative flex-1">
                <Search className="absolute left-3.5 top-2.5 text-slate-400" size={16} />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search cashbook by ref #, description, category, or staff..."
                  className="w-full pl-10 pr-4 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 text-slate-900 font-medium placeholder:text-slate-400"
                />
              </div>

              <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl text-xs font-bold text-slate-600 border border-slate-200">
                <button
                  onClick={() => setFilterType('ALL')}
                  className={`px-3 py-1.5 rounded-lg transition-colors ${
                    filterType === 'ALL' ? 'bg-white text-slate-900 shadow-2xs' : 'hover:text-slate-900'
                  }`}
                >
                  All Flow
                </button>
                <button
                  onClick={() => setFilterType('IN')}
                  className={`px-3 py-1.5 rounded-lg transition-colors ${
                    filterType === 'IN' ? 'bg-emerald-600 text-white shadow-2xs' : 'hover:text-slate-900'
                  }`}
                >
                  Cash IN
                </button>
                <button
                  onClick={() => setFilterType('OUT')}
                  className={`px-3 py-1.5 rounded-lg transition-colors ${
                    filterType === 'OUT' ? 'bg-rose-600 text-white shadow-2xs' : 'hover:text-slate-900'
                  }`}
                >
                  Cash OUT
                </button>
              </div>
            </div>
          </div>

          {/* Cashbook Table */}
          <CashbookTable transactions={filteredTx} />
        </>
      )}
    </div>
  );
}
