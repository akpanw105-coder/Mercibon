'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { FinanceEntryView } from '@/lib/finance-view';
import { ExpenseCategoryBadge } from './expense-category-badge';
import {
  FileText,
  Eye,
  Calendar,
  CreditCard,
  User,
  LayoutGrid,
  List,
  Building,
} from 'lucide-react';

interface ExpenseTableProps {
  expenses: FinanceEntryView[];
}

function toAbs(value: number): number {
  return Math.abs(Number.isFinite(value) ? value : 0);
}

export function ExpenseTable({ expenses }: ExpenseTableProps) {
  const [viewMode, setViewMode] = useState<'table' | 'grid'>('table');

  if (expenses.length === 0) {
    return (
      <div className="p-8 text-center rounded-2xl bg-white border border-slate-200 shadow-sm space-y-3">
        <FileText size={36} className="mx-auto text-slate-300" />
        <h3 className="text-sm font-extrabold text-slate-800">No Expenses Found</h3>
        <p className="text-xs text-slate-500 max-w-sm mx-auto">
          No expense records matched your active search or filter criteria. Try adjusting your filters.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {/* View mode toggle header */}
      <div className="flex items-center justify-end gap-2 text-xs font-semibold">
        <div className="inline-flex items-center rounded-lg bg-slate-100 p-1 text-slate-600 border border-slate-200">
          <button
            onClick={() => setViewMode('table')}
            className={`px-2.5 py-1 rounded-md flex items-center gap-1 transition-colors ${
              viewMode === 'table' ? 'bg-white text-slate-900 font-bold shadow-2xs' : 'hover:text-slate-900'
            }`}
          >
            <List size={14} /> Table
          </button>
          <button
            onClick={() => setViewMode('grid')}
            className={`px-2.5 py-1 rounded-md flex items-center gap-1 transition-colors ${
              viewMode === 'grid' ? 'bg-white text-slate-900 font-bold shadow-2xs' : 'hover:text-slate-900'
            }`}
          >
            <LayoutGrid size={14} /> Grid Cards
          </button>
        </div>
      </div>

      {viewMode === 'table' ? (
        /* Desktop Table View */
        <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[10px] uppercase font-bold text-slate-500">
                  <th className="py-3.5 px-4">Expense ID</th>
                  <th className="py-3.5 px-4">Category</th>
                  <th className="py-3.5 px-4">Description & Account</th>
                  <th className="py-3.5 px-4">Payment Method</th>
                  <th className="py-3.5 px-4">Paid By</th>
                  <th className="py-3.5 px-4 text-right">Amount (₦)</th>
                  <th className="py-3.5 px-4 text-center">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium text-slate-800">
                {expenses.map((exp) => (
                  <tr key={exp.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3.5 px-4">
                      <div className="font-mono font-bold text-slate-900">
                        {exp.referenceId ?? exp.id.slice(0, 8).toUpperCase()}
                      </div>
                      <div className="text-[10px] text-slate-400 flex items-center gap-1">
                        <Calendar size={10} /> {exp.dateLabel}
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <ExpenseCategoryBadge category={exp.category} />
                    </td>
                    <td className="py-3.5 px-4 max-w-xs">
                      <div className="font-semibold text-slate-900 truncate" title={exp.description ?? ''}>
                        {exp.description ?? 'No description'}
                      </div>
                      <div className="text-[10px] text-slate-500 flex items-center gap-1 mt-0.5">
                        <Building size={10} /> Account: {exp.accountName}
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="inline-flex items-center gap-1 text-slate-700 font-semibold">
                        <CreditCard size={12} className="text-slate-400" /> {exp.paymentMethod}
                      </span>
                      {exp.referenceType && (
                        <div className="text-[10px] text-slate-400 font-mono">{exp.referenceType}</div>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-slate-700">
                      <div className="flex items-center gap-1">
                        <User size={12} className="text-slate-400" />
                        {exp.loggedByStaffId ? exp.loggedByStaffId.slice(0, 8) : '—'}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <div className="font-black text-rose-600 text-sm">
                        -₦{toAbs(exp.signedAmount).toLocaleString()}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-center">
                      <Link
                        href={`/finance/expenses/${exp.id}`}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors"
                      >
                        <Eye size={13} /> View
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* Grid Cards View */
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {expenses.map((exp) => (
            <div
              key={exp.id}
              className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-sm space-y-3 flex flex-col justify-between hover:shadow-md transition-shadow"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold text-slate-900">
                    {exp.referenceId ?? exp.id.slice(0, 8).toUpperCase()}
                  </span>
                  <span className="text-[10px] text-slate-400">{exp.dateLabel}</span>
                </div>
                <div>
                  <ExpenseCategoryBadge category={exp.category} />
                </div>
                <h4 className="text-xs font-extrabold text-slate-900 line-clamp-2 leading-relaxed">
                  {exp.description ?? 'No description'}
                </h4>
              </div>

              <div className="pt-2 border-t border-slate-100 space-y-1 text-xs">
                <div className="flex justify-between items-center">
                  <span className="text-slate-400 text-[11px]">Amount:</span>
                  <span className="font-black text-rose-600 text-sm">
                    -₦{toAbs(exp.signedAmount).toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between items-center text-[11px] text-slate-600">
                  <span>Method:</span>
                  <span className="font-semibold">{exp.paymentMethod}</span>
                </div>
                <div className="flex justify-between items-center text-[11px] text-slate-600">
                  <span>Account:</span>
                  <span className="font-semibold">{exp.accountName}</span>
                </div>
                <div className="flex justify-between items-center text-[11px] text-slate-600">
                  <span>Date:</span>
                  <span>{exp.dateLabel}</span>
                </div>
              </div>

              <div className="pt-2">
                <Link
                  href={`/finance/expenses/${exp.id}`}
                  className="w-full py-2 rounded-xl text-xs font-bold bg-slate-900 text-white hover:bg-slate-800 text-center block transition-colors"
                >
                  View Details
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
