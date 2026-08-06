'use client';

import React from 'react';
import { ProfitLossView } from '@/lib/finance-view';
import { TrendingUp, DollarSign } from 'lucide-react';

interface ProfitLossSummaryProps {
  statement: ProfitLossView;
}

function toMoney(value: number): string {
  const safe = Number.isFinite(value) ? value : 0;
  return safe.toLocaleString(undefined, { maximumFractionDigits: 2 });
}

export function ProfitLossSummary({ statement }: ProfitLossSummaryProps) {
  const period =
    statement.fromDate && statement.toDate
      ? `${statement.fromDate} — ${statement.toDate}`
      : statement.fromDate
        ? `From ${statement.fromDate}`
        : statement.toDate
          ? `Up to ${statement.toDate}`
          : 'All recorded finance entries';

  return (
    <div className="bg-white rounded-2xl border border-slate-200/90 shadow-lg overflow-hidden space-y-6 p-4 sm:p-6">
      {/* Top Title Banner */}
      <div className="bg-slate-900 text-white p-5 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 border border-slate-800">
        <div>
          <div className="text-emerald-400 font-extrabold text-xs uppercase tracking-wider flex items-center gap-1.5">
            <TrendingUp size={16} /> MERCIBON VENTURES LTD
          </div>
          <h2 className="text-xl font-black text-white mt-0.5">Profit & Loss (P&L) Financial Ledger</h2>
        </div>
        <div className="text-left sm:text-right text-xs">
          <div className="font-bold text-slate-300">Reporting Period</div>
          <div className="text-emerald-400 font-mono text-[11px] mt-0.5">{period}</div>
        </div>
      </div>

      {/* Main Income & Expense Breakdown Table */}
      <div className="space-y-6 text-xs text-slate-800">
        {/* Section 1: REVENUE & INCOME */}
        <div className="space-y-2">
          <div className="flex justify-between items-center py-2 px-3 bg-emerald-50 border-l-4 border-emerald-600 rounded-r-lg font-black text-emerald-900 text-sm">
            <span>1. REVENUE & TRADING INCOME</span>
            <span>₦{toMoney(statement.totalRevenue)}</span>
          </div>
          <div className="pl-4 space-y-1.5 font-medium text-slate-700">
            <div className="flex justify-between py-1 border-b border-slate-100">
              <span>Sales Revenue:</span>
              <span className="font-bold text-slate-900">₦{toMoney(statement.salesRevenue)}</span>
            </div>
            <div className="flex justify-between py-1">
              <span>Other Miscellaneous Income:</span>
              <span className="font-bold text-slate-900">₦{toMoney(statement.otherIncome)}</span>
            </div>
          </div>
        </div>

        {/* Section 2: COST OF SALES / DIRECT COSTS */}
        <div className="space-y-2">
          <div className="flex justify-between items-center py-2 px-3 bg-amber-50 border-l-4 border-amber-600 rounded-r-lg font-black text-amber-900 text-sm">
            <span>2. COST OF GOODS SOLD (COGS)</span>
            <span>(₦{toMoney(statement.costOfGoodsSold)})</span>
          </div>
          <div className="pl-4 space-y-1.5 font-medium text-slate-700">
            <div className="flex justify-between py-1">
              <span>Cost of Goods Sold (recorded purchase expenses):</span>
              <span className="font-bold text-slate-900">₦{toMoney(statement.costOfGoodsSold)}</span>
            </div>
          </div>
        </div>

        {/* GROSS PROFIT HIGHLIGHT */}
        <div className="p-4 rounded-xl bg-slate-900 text-white flex justify-between items-center font-black text-base border border-slate-800">
          <span className="flex items-center gap-2">
            <DollarSign className="text-emerald-400" size={20} /> GROSS TRADING PROFIT:
          </span>
          <span className="text-emerald-400 text-xl font-mono">
            ₦{toMoney(statement.grossProfit)}
          </span>
        </div>

        {/* Section 3: OPERATING EXPENSES BREAKDOWN */}
        <div className="space-y-2">
          <div className="flex justify-between items-center py-2 px-3 bg-rose-50 border-l-4 border-rose-600 rounded-r-lg font-black text-rose-900 text-sm">
            <span>3. OPERATING EXPENSES (OPEX)</span>
            <span>(₦{toMoney(statement.operatingExpenses)})</span>
          </div>
          <div className="pl-4 space-y-1.5 font-medium text-slate-700">
            <div className="flex justify-between py-1">
              <span>Total Operating Expenses (all categories):</span>
              <span className="font-bold text-slate-900">₦{toMoney(statement.operatingExpenses)}</span>
            </div>
          </div>
        </div>

        {/* OPERATING PROFIT */}
        <div className="p-4 rounded-xl bg-slate-100 border border-slate-200 flex justify-between items-center font-black text-sm text-slate-900">
          <span>OPERATING PROFIT (before tax):</span>
          <span className="font-mono">₦{toMoney(statement.operatingProfit)}</span>
        </div>

        {/* NET PROFIT FINAL RESULT */}
        <div className="p-5 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-700 text-white flex flex-col sm:flex-row justify-between items-center font-black gap-2 shadow-md">
          <div>
            <div className="text-xs uppercase tracking-wider text-emerald-100">FINAL NET OPERATING PROFIT</div>
            <div className="text-[11px] text-emerald-200 font-normal">
              After deducting all cost of sales and operational expenses
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-mono text-white tracking-tight">
            ₦{toMoney(statement.netProfit)}
          </div>
        </div>
      </div>
    </div>
  );
}
