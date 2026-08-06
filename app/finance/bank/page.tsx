'use client';

import React, { useEffect, useState } from 'react';
import { getFinanceEntries, getFinanceSummary } from '@/lib/finance-actions';
import { FinanceHeader } from '@/components/finance/finance-header';
import { BankSummaryCard } from '@/components/finance/bank-summary-card';
import { BankTransactionTable } from '@/components/finance/bank-transaction-table';
import type { BankAccountView, FinanceEntryView, FinanceSummaryView } from '@/lib/finance-view';
import { Building2, Plus, Loader2, AlertTriangle, RotateCcw, Info, X } from 'lucide-react';

export default function BankManagementPage() {
  const [summary, setSummary] = useState<FinanceSummaryView | null>(null);
  const [transactions, setTransactions] = useState<FinanceEntryView[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [linkNotice, setLinkNotice] = useState('');

  const load = async () => {
    setLoading(true);
    setLoadError('');

    const [summaryResult, entriesResult] = await Promise.all([
      getFinanceSummary(),
      getFinanceEntries({ accountName: 'Bank', pageSize: 100, sortBy: 'recent' }),
    ]);

    if (summaryResult.error) {
      setLoadError(summaryResult.error.message);
      setLoading(false);
      return;
    }

    setSummary(summaryResult.data);
    setTransactions(entriesResult.error ? [] : (entriesResult.data.items ?? []));
    setLoading(false);
  };

  useEffect(() => {
    void load();
  }, []);

  const bankAccount: BankAccountView | null = summary
    ? {
        id: 'bank-consolidated',
        bankName: 'Corporate Bank Accounts',
        accountType: 'Consolidated Balance',
        accountNumberMasked: null,
        accountName: 'Mercibon Ventures Ltd',
        balance: summary.bankBalance,
        isDefault: true,
      }
    : null;

  return (
    <div className="max-w-7xl mx-auto space-y-6 w-full min-w-0">
      <FinanceHeader
        title="Bank Accounts & Corporate Liquidity"
        description="Monitor corporate bank balances, POS terminal auto-settlements, and supplier wire transfers for Mercibon Ventures."
        currentTab="bank"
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
            <AlertTriangle size={16} /> Failed to load bank data: {loadError}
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
      {!loading && !loadError && summary && (
        <>
          {/* Total Liquidity KPI Banner */}
          <div className="p-4 sm:p-6 rounded-2xl bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 text-white shadow-lg border border-slate-700 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <span className="text-xs font-bold uppercase text-emerald-400 tracking-wider flex items-center gap-1.5">
                <Building2 size={16} /> TOTAL CORPORATE BANK LIQUIDITY
              </span>
              <div className="text-3xl font-black text-white tracking-tight">
                ₦{summary.bankBalance.toLocaleString()}
              </div>
              <p className="text-xs text-slate-300">
                Consolidated balance across all bank-account finance entries
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() =>
                  setLinkNotice('Linking new bank accounts requires a write-enabled server action, which is not wired up yet. The Finance module is currently read-only.')
                }
                className="px-4 py-2.5 rounded-xl font-bold text-xs bg-emerald-600 hover:bg-emerald-500 text-white shadow transition-colors flex items-center gap-1.5"
              >
                <Plus size={15} /> Link Bank Account
              </button>
            </div>
          </div>

          {/* Inline link notice */}
          {linkNotice && (
            <div className="bg-blue-50 border border-blue-200 text-blue-800 rounded-2xl px-4 py-3 text-xs font-bold flex items-start justify-between gap-3">
              <span className="flex items-start gap-2">
                <Info className="w-4 h-4 shrink-0 mt-0.5" />
                {linkNotice}
              </span>
              <button
                type="button"
                onClick={() => setLinkNotice('')}
                className="p-1 text-blue-400 hover:text-blue-700 shrink-0"
                title="Dismiss"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {/* Bank Account Cards Grid */}
          <div className="space-y-3">
            <h3 className="text-xs font-black uppercase tracking-wider text-slate-500">
              Corporate Bank Accounts Directory
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {bankAccount && <BankSummaryCard account={bankAccount} />}
            </div>
          </div>

          {/* Bank Transactions Table */}
          <div className="space-y-3">
            <BankTransactionTable transactions={transactions} />
          </div>
        </>
      )}
    </div>
  );
}
