'use client';

import React from 'react';
import { type TopExpenseCategoryView } from '@/lib/finance-view';
import { BarChart3, PieChart, Inbox } from 'lucide-react';

interface IncomeExpenseChartProps {
  monthly: readonly {
    readonly key: string;
    readonly label: string;
    readonly income: number;
    readonly expenses: number;
    readonly net: number;
  }[];
  categories: readonly TopExpenseCategoryView[];
}

const CATEGORY_COLORS: Record<string, string> = {
  Fuel: '#f59e0b',
  Transportation: '#0ea5e9',
  'Loading & Offloading': '#8b5cf6',
  'Shop Rent': '#f43f5e',
  'Staff Salary': '#10b981',
  'Staff Welfare': '#14b8a6',
  Electricity: '#eab308',
  Internet: '#6366f1',
  'Packaging Materials': '#a16207',
  'Shop Maintenance': '#64748b',
  'Equipment Repairs': '#ef4444',
  Security: '#3b82f6',
  Miscellaneous: '#94a3b8',
};

const FALLBACK_COLORS = ['#10b981', '#f43f5e', '#0ea5e9', '#8b5cf6', '#f59e0b', '#6366f1', '#14b8a6', '#ef4444'];

function categoryColor(category: string, index: number): string {
  return CATEGORY_COLORS[category] ?? FALLBACK_COLORS[index % FALLBACK_COLORS.length];
}

function formatMoney(value: number): string {
  const safe = Number.isFinite(value) ? value : 0;
  if (safe >= 1_000_000) {
    return `${(safe / 1_000_000).toFixed(safe >= 10_000_000 ? 0 : 1)}M`;
  }
  if (safe >= 1_000) {
    return `${(safe / 1_000).toFixed(0)}k`;
  }
  return safe.toLocaleString();
}

export function IncomeExpenseChart({ monthly, categories }: IncomeExpenseChartProps) {
  const maxVal = Math.max(
    1,
    ...monthly.map((point) => Math.max(point.income, point.expenses)),
  );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Monthly Income vs Expense Bar Visualizer */}
      <div className="lg:col-span-7 p-5 rounded-2xl bg-white border border-slate-200/80 shadow-sm space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <BarChart3 size={18} className="text-emerald-600" />
            <h3 className="font-extrabold text-sm text-slate-900">Monthly Revenue vs. Expense Trend</h3>
          </div>
          <span className="text-xs text-slate-400 font-mono">Live ledger series</span>
        </div>

        {/* Legend */}
        <div className="flex items-center gap-4 text-xs font-semibold text-slate-600">
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-full bg-emerald-500 inline-block" />
            <span>Monthly Revenue</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-full bg-rose-500 inline-block" />
            <span>Expenses</span>
          </div>
        </div>

        {/* Bars Container */}
        {monthly.length === 0 ? (
          <div className="h-56 flex flex-col items-center justify-center gap-2 text-slate-400">
            <Inbox size={28} />
            <p className="text-xs font-semibold">No monthly activity recorded yet.</p>
          </div>
        ) : (
          <div className="h-56 flex items-end justify-between gap-3 pt-6 pb-2 px-2 border-b border-slate-200">
            {monthly.map((point, i) => {
              const incHeight = Math.min(100, (point.income / maxVal) * 100);
              const expHeight = Math.min(100, (point.expenses / maxVal) * 100);

              return (
                <div key={i} className="flex-1 flex flex-col items-center gap-1 h-full justify-end group">
                  <div className="w-full flex items-end justify-center gap-1.5 h-full">
                    {/* Income Bar */}
                    <div
                      style={{ height: `${incHeight}%` }}
                      className="w-full max-w-[20px] bg-emerald-500 rounded-t-md hover:bg-emerald-600 transition-all relative group/bar"
                    >
                      <span className="opacity-0 group-hover/bar:opacity-100 absolute -top-7 left-1/2 -translate-x-1/2 bg-slate-900 text-white text-[10px] font-bold px-1.5 py-0.5 rounded shadow pointer-events-none whitespace-nowrap z-10">
                        ₦{formatMoney(point.income)}
                      </span>
                    </div>
                    {/* Expense Bar */}
                    <div
                      style={{ height: `${expHeight}%` }}
                      className="w-full max-w-[14px] bg-rose-400 rounded-t-md hover:bg-rose-500 transition-all relative group/bar"
                    >
                      <span className="opacity-0 group-hover/bar:opacity-100 absolute -top-7 left-1/2 -translate-x-1/2 bg-slate-900 text-white text-[10px] font-bold px-1.5 py-0.5 rounded shadow pointer-events-none whitespace-nowrap z-10">
                        ₦{formatMoney(point.expenses)}
                      </span>
                    </div>
                  </div>
                  <span className="text-[10px] text-slate-500 font-semibold truncate max-w-full">
                    {point.label.split(' ')[0]}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Expense Category Breakdown Pie/Progress List */}
      <div className="lg:col-span-5 p-5 rounded-2xl bg-white border border-slate-200/80 shadow-sm space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <PieChart size={18} className="text-emerald-600" />
            <h3 className="font-extrabold text-sm text-slate-900">Expense Category Distribution</h3>
          </div>
          <span className="text-xs text-slate-400 font-mono">Live breakdown</span>
        </div>

        {categories.length === 0 ? (
          <div className="py-10 flex flex-col items-center justify-center gap-2 text-slate-400">
            <Inbox size={28} />
            <p className="text-xs font-semibold">No expense categories recorded yet.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {categories.map((item, idx) => (
              <div key={idx} className="space-y-1">
                <div className="flex justify-between text-xs font-semibold">
                  <span className="text-slate-800 flex items-center gap-1.5">
                    <span
                      className="w-2.5 h-2.5 rounded-full inline-block"
                      style={{ backgroundColor: categoryColor(item.category, idx) }}
                    />
                    {item.category}
                  </span>
                  <span className="text-slate-900 font-bold">
                    ₦{formatMoney(item.amount)} ({item.percentage.toFixed(1)}%)
                  </span>
                </div>
                <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{
                      width: `${Math.min(100, item.percentage)}%`,
                      backgroundColor: categoryColor(item.category, idx),
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
