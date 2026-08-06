'use client';

import React from 'react';
import { CashbookEntryView } from '@/lib/finance-view';
import { ArrowDownLeft, ArrowUpRight, BookOpen, User, Wallet } from 'lucide-react';

interface CashbookTableProps {
  transactions: CashbookEntryView[];
}

function toAbs(value: number): number {
  return Math.abs(Number.isFinite(value) ? value : 0);
}

export function CashbookTable({ transactions }: CashbookTableProps) {
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm space-y-3">
      <div className="p-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Wallet size={18} className="text-emerald-600" />
          <h3 className="font-extrabold text-xs uppercase tracking-wider text-slate-700">
            Daily Shop Cashbook Transactions Ledger
          </h3>
        </div>
        <span className="text-xs text-slate-500 font-medium">{transactions.length} entries logged</span>
      </div>

      {transactions.length === 0 ? (
        <div className="p-10 text-center space-y-3">
          <BookOpen size={36} className="mx-auto text-slate-300" />
          <h3 className="text-sm font-extrabold text-slate-800">No Cashbook Entries</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            No cash-account movements matched your search or flow filter. Try adjusting the filters.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-100/70 border-b border-slate-200 text-[10px] uppercase font-bold text-slate-600">
                <th className="py-3 px-4">Date & Time</th>
                <th className="py-3 px-4">Ref Number</th>
                <th className="py-3 px-4">Flow Type</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Description</th>
                <th className="py-3 px-4 text-slate-700">Handled By</th>
                <th className="py-3 px-4 text-right">Amount (₦)</th>
                <th className="py-3 px-4 text-right">Running Balance (₦)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium text-slate-800">
              {transactions.map((tx) => {
                const isIn = tx.signedAmount >= 0;
                return (
                  <tr key={tx.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3.5 px-4 font-mono text-[11px] text-slate-500 whitespace-nowrap">
                      {tx.dateTimeLabel}
                    </td>
                    <td className="py-3.5 px-4 font-mono font-bold text-slate-900">
                      {tx.referenceId ?? tx.id.slice(0, 8).toUpperCase()}
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`inline-flex items-center gap-1 font-extrabold px-2.5 py-0.5 rounded-full text-[10px] border ${
                          isIn
                            ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                            : 'bg-rose-100 text-rose-800 border-rose-300'
                        }`}
                      >
                        {isIn ? <ArrowDownLeft size={11} /> : <ArrowUpRight size={11} />}
                        {isIn ? 'CASH IN' : 'CASH OUT'}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-semibold text-slate-800">{tx.entryTypeLabel}</td>
                    <td className="py-3.5 px-4 text-slate-600 max-w-xs">
                      {tx.description ?? 'No description'}
                    </td>
                    <td className="py-3.5 px-4 text-slate-700 font-semibold flex items-center gap-1">
                      <User size={11} className="text-slate-400" />
                      {tx.loggedByStaffId ? tx.loggedByStaffId.slice(0, 8) : '—'}
                    </td>
                    <td
                      className={`py-3.5 px-4 text-right font-black ${
                        isIn ? 'text-emerald-700' : 'text-rose-600'
                      }`}
                    >
                      {isIn ? '+' : '-'}₦{toAbs(tx.signedAmount).toLocaleString()}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono font-bold text-slate-900">
                      ₦{tx.runningBalance.toLocaleString()}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
