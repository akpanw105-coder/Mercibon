'use client';

import React, { useEffect, useState } from 'react';
import { getMonthlySummary, getProfitLoss, getTopExpenseCategories } from '@/lib/finance-actions';
import { FinanceHeader } from '@/components/finance/finance-header';
import { ProfitLossSummary } from '@/components/finance/profit-loss-summary';
import { IncomeExpenseChart } from '@/components/finance/income-expense-chart';
import type { MonthlySummaryView, ProfitLossView, TopExpenseCategoryView } from '@/lib/finance-view';
import { Printer, Download, Calendar, Loader2, AlertTriangle, RotateCcw, Info, X } from 'lucide-react';

export default function ProfitLossPage() {
  const [statement, setStatement] = useState<ProfitLossView | null>(null);
  const [monthly, setMonthly] = useState<MonthlySummaryView | null>(null);
  const [categories, setCategories] = useState<TopExpenseCategoryView[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [exportNotice, setExportNotice] = useState('');

  const load = async () => {
    setLoading(true);
    setLoadError('');

    const [plResult, monthlyResult, categoriesResult] = await Promise.all([
      getProfitLoss({}),
      getMonthlySummary({ count: 6 }),
      getTopExpenseCategories({}, 8),
    ]);

    if (plResult.error) {
      setLoadError(plResult.error.message);
      setLoading(false);
      return;
    }

    setStatement(plResult.data);
    setMonthly(monthlyResult.error ? null : monthlyResult.data);
    setCategories(categoriesResult.error ? [] : (categoriesResult.data ?? []));
    setLoading(false);
  };

  useEffect(() => {
    void load();
  }, []);

  const periodLabel =
    statement && statement.fromDate && statement.toDate
      ? `${statement.fromDate} – ${statement.toDate}`
      : 'All recorded finance entries';

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
      <FinanceHeader
        title="Profit & Loss Statement (P&L)"
        description="Quarterly financial trading ledgers, gross margins, and net operating income for Mercibon Ventures."
        currentTab="profit-loss"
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
            <AlertTriangle size={16} /> Failed to load the profit & loss statement: {loadError}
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
      {!loading && !loadError && statement && (
        <>
          {/* Action Banner */}
          <div className="p-4 rounded-xl bg-white border border-slate-200/80 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2 text-slate-700">
              <Calendar size={16} className="text-emerald-600" />
              <span>
                Financial Reporting Period: <strong>{periodLabel}</strong>
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() =>
                  setExportNotice(
                    'PDF export requires a server-side report generator, which is not wired up yet. Use the print option instead.',
                  )
                }
                className="px-3.5 py-2 rounded-xl font-bold bg-slate-100 text-slate-800 hover:bg-slate-200 transition-colors flex items-center gap-1.5"
              >
                <Download size={14} /> Export PDF Statement
              </button>
              <button
                onClick={() => window.print()}
                className="px-3.5 py-2 rounded-xl font-bold bg-slate-900 text-white hover:bg-slate-800 transition-colors flex items-center gap-1.5"
              >
                <Printer size={14} /> Print P&L Report
              </button>
            </div>
          </div>

          {/* Inline export notice */}
          {exportNotice && (
            <div className="bg-blue-50 border border-blue-200 text-blue-800 rounded-2xl px-4 py-3 text-xs font-bold flex items-start justify-between gap-3">
              <span className="flex items-start gap-2">
                <Info className="w-4 h-4 shrink-0 mt-0.5" />
                {exportNotice}
              </span>
              <button
                type="button"
                onClick={() => setExportNotice('')}
                className="p-1 text-blue-400 hover:text-blue-700 shrink-0"
                title="Dismiss"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {/* Profit & Loss Summary Statement */}
          <ProfitLossSummary statement={statement} />

          {/* Visual Charts */}
          <IncomeExpenseChart monthly={monthly?.points ?? []} categories={categories} />
        </>
      )}
    </div>
  );
}
