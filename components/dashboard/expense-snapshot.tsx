import React from 'react';
import { Receipt, TrendingUp, AlertCircle } from 'lucide-react';
import { expenseSnapshot } from '@/lib/mock-dashboard-data';

export function ExpenseSnapshotWidget() {
  return (
    <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/80 shadow-sm flex flex-col justify-between space-y-4">
      <div className="flex items-center justify-between border-b border-slate-100 pb-3">
        <div className="flex items-center gap-2">
          <Receipt className="w-5 h-5 text-purple-600" />
          <h2 className="text-sm font-bold text-slate-900 tracking-tight">Expense Snapshot</h2>
        </div>
        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Outflows</span>
      </div>

      <div className="grid grid-cols-3 gap-2 text-center">
        <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200/70">
          <span className="text-[10px] font-bold text-slate-400 uppercase">Today</span>
          <p className="text-sm font-black text-slate-900 mt-0.5">
            ₦{expenseSnapshot.today.toLocaleString()}
          </p>
        </div>

        <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200/70">
          <span className="text-[10px] font-bold text-slate-400 uppercase">This Week</span>
          <p className="text-sm font-black text-slate-900 mt-0.5">
            ₦{expenseSnapshot.thisWeek.toLocaleString()}
          </p>
        </div>

        <div className="p-2.5 bg-purple-50 rounded-xl border border-purple-200/80">
          <span className="text-[10px] font-bold text-purple-800 uppercase">This Month</span>
          <p className="text-sm font-black text-purple-900 mt-0.5">
            ₦{expenseSnapshot.thisMonth.toLocaleString()}
          </p>
        </div>
      </div>

      <div className="p-3 bg-purple-50/50 rounded-xl border border-purple-200/70 space-y-1">
        <span className="text-[10px] font-bold text-purple-700 uppercase">Largest Single Expense</span>
        <div className="flex items-center justify-between text-xs">
          <span className="font-bold text-slate-900">{expenseSnapshot.largestExpense.description}</span>
          <span className="font-black text-rose-700">₦{expenseSnapshot.largestExpense.amount.toLocaleString()}</span>
        </div>
        <p className="text-[10px] text-slate-400">
          {expenseSnapshot.largestExpense.category} • {expenseSnapshot.largestExpense.date}
        </p>
      </div>

      <button
        type="button"
        onClick={() => alert('Opening Expense Voucher Manager...')}
        className="w-full py-2 bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 rounded-xl text-xs font-bold transition-colors text-center"
      >
        Record & View All Expenses
      </button>
    </div>
  );
}
