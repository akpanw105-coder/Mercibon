'use client';

import React, { useEffect, useState, use } from 'react';
import Link from 'next/link';
import { getFinanceEntry } from '@/lib/finance-actions';
import { FinanceHeader } from '@/components/finance/finance-header';
import { ExpenseCategoryBadge } from '@/components/finance/expense-category-badge';
import { ExpenseStatusBadge } from '@/components/finance/expense-status-badge';
import type { FinanceEntryView } from '@/lib/finance-view';
import {
  Receipt,
  CreditCard,
  User,
  Building,
  FileText,
  Paperclip,
  Printer,
  CheckCircle2,
  ArrowLeft,
  Download,
  Loader2,
  AlertTriangle,
  Info,
  X,
} from 'lucide-react';

export default function ExpenseDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params);
  const expenseId = resolvedParams.id;

  const [expense, setExpense] = useState<FinanceEntryView | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [downloadNotice, setDownloadNotice] = useState('');

  const load = async () => {
    setLoading(true);
    setLoadError('');
    const result = await getFinanceEntry(expenseId);
    if (result.error) {
      setLoadError(result.error.message);
      setLoading(false);
      return;
    }
    setExpense(result.data);
    setLoading(false);
  };

  useEffect(() => {
    void load();
  }, [expenseId]);

  const expenseNumber = expense?.referenceId ?? (expense ? `EXP-${expense.id.slice(0, 8).toUpperCase()}` : '');
  const notes = expense
    ? `Entry type: ${expense.entryTypeLabel}. Logged ${expense.dateTimeLabel}${
        expense.loggedByStaffId ? ` by ${expense.loggedByStaffId}` : ''
      }.${expense.referenceType ? ` Reference: ${expense.referenceType}` : ''}`
    : '';

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
      <FinanceHeader
        title={expense ? `Expense Voucher: ${expenseNumber}` : 'Expense Voucher'}
        description={
          expense
            ? `Logged on ${expense.dateLabel}${expense.loggedByStaffId ? ` by ${expense.loggedByStaffId}` : ''}`
            : 'Loading expense voucher...'
        }
        backHref="/finance/expenses"
        currentTab="expense-detail"
      />

      {/* Loading state */}
      {loading && (
        <div className="flex items-center justify-center py-16">
          <Loader2 className="animate-spin text-emerald-600" size={28} />
        </div>
      )}

      {/* Error / not found state */}
      {!loading && loadError && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-bold flex items-center justify-between gap-3">
          <span className="flex items-center gap-2">
            <AlertTriangle size={16} /> {loadError}
          </span>
          <div className="flex items-center gap-2">
            <Link
              href="/finance/expenses"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-600 text-white hover:bg-rose-700 transition-colors"
            >
              <ArrowLeft size={13} /> Back to Expenses
            </Link>
            <button
              onClick={load}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white text-rose-700 border border-rose-300 hover:bg-rose-100 transition-colors"
            >
              Retry
            </button>
          </div>
        </div>
      )}

      {/* Content */}
      {!loading && !loadError && expense && (
        <>
          {/* Main Expense Banner */}
          <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="p-3.5 rounded-2xl bg-slate-900 text-emerald-400 font-mono text-lg font-bold">
                <Receipt size={24} />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-base font-extrabold text-slate-900">
                    {expenseNumber}
                  </span>
                  <ExpenseStatusBadge status="Approved" size="md" />
                </div>
                <div className="mt-1">
                  <ExpenseCategoryBadge category={expense.category} size="sm" />
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-slate-900 text-white hover:bg-slate-800 transition-colors shadow-sm"
              >
                <Printer size={15} /> Print Voucher
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left Column: Voucher Details */}
            <div className="lg:col-span-8 space-y-6">
              <div className="p-6 rounded-2xl bg-white border border-slate-200/80 shadow-sm space-y-5">
                <div className="border-b border-slate-100 pb-3 flex justify-between items-center">
                  <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
                    Expense Voucher Breakdown
                  </h3>
                  <span className="text-xs text-slate-400">Date: {expense.dateLabel}</span>
                </div>

                {/* Amount Big Highlight */}
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                  <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                    VOUCHER AMOUNT
                  </span>
                  <div className="text-3xl font-black text-emerald-700 font-mono">
                    ₦{Math.abs(expense.signedAmount).toLocaleString()}
                  </div>
                </div>

                {/* Fields grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div className="space-y-1">
                    <span className="font-bold text-slate-400 uppercase text-[10px] block">
                      DESCRIPTION
                    </span>
                    <p className="font-semibold text-slate-900 leading-relaxed">{expense.description}</p>
                  </div>

                  <div className="space-y-1">
                    <span className="font-bold text-slate-400 uppercase text-[10px] block">
                      PAYMENT METHOD
                    </span>
                    <p className="font-semibold text-slate-900 flex items-center gap-1">
                      <CreditCard size={13} className="text-slate-400" /> {expense.paymentMethod}
                    </p>
                  </div>

                  <div className="space-y-1">
                    <span className="font-bold text-slate-400 uppercase text-[10px] block">
                      AUTHORIZING OFFICER
                    </span>
                    <p className="font-semibold text-slate-900 flex items-center gap-1">
                      <User size={13} className="text-slate-400" /> {expense.loggedByStaffId ?? '—'}
                    </p>
                  </div>

                  <div className="space-y-1">
                    <span className="font-bold text-slate-400 uppercase text-[10px] block">
                      PAYMENT ACCOUNT
                    </span>
                    <p className="font-semibold text-slate-900 flex items-center gap-1">
                      <Building size={13} className="text-slate-400" /> {expense.accountName || 'N/A Direct Expense'}
                    </p>
                  </div>

                  <div className="space-y-1">
                    <span className="font-bold text-slate-400 uppercase text-[10px] block">
                      RECEIPT REFERENCE #
                    </span>
                    <p className="font-mono font-bold text-slate-900">
                      {expense.referenceId ?? 'None Attached'}
                    </p>
                  </div>

                  <div className="space-y-1">
                    <span className="font-bold text-slate-400 uppercase text-[10px] block">
                      AUDIT STATUS
                    </span>
                    <p className="font-bold text-emerald-700 flex items-center gap-1">
                      <CheckCircle2 size={13} /> Recorded & Settled in Ledger
                    </p>
                  </div>
                </div>

                {/* Notes */}
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700 space-y-1">
                  <span className="font-bold text-slate-900 block">Ledger Audit Trail:</span>
                  <p className="italic text-slate-600">{notes}</p>
                </div>
              </div>
            </div>

            {/* Right Column: Receipt Attachment UI & Actions */}
            <div className="lg:col-span-4 space-y-6">
              <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-sm space-y-4">
                <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                  <h4 className="font-extrabold text-xs text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                    <Paperclip size={14} className="text-emerald-600" /> Receipt Attachment
                  </h4>
                  <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
                    Ledger Record
                  </span>
                </div>

                {downloadNotice && (
                  <div className="bg-blue-50 border border-blue-200 text-blue-800 rounded-xl px-3 py-2 text-[11px] font-bold flex items-start justify-between gap-2">
                    <span className="flex items-start gap-1.5">
                      <Info className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                      {downloadNotice}
                    </span>
                    <button
                      type="button"
                      onClick={() => setDownloadNotice('')}
                      className="p-0.5 text-blue-400 hover:text-blue-700 shrink-0"
                      title="Dismiss"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                )}

                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-center space-y-3">
                  <div className="w-12 h-12 rounded-xl bg-slate-200 text-slate-600 flex items-center justify-center mx-auto">
                    <FileText size={24} />
                  </div>
                  <div>
                    <div className="font-bold text-xs text-slate-900">
                      {expense.referenceId ? `${expense.referenceId}.pdf` : 'ledger_entry.pdf'}
                    </div>
                    <div className="text-[10px] text-slate-400">Recorded on {expense.dateLabel}</div>
                  </div>
                  <button
                    onClick={() =>
                      setDownloadNotice(
                        'Receipt file downloads are not wired up yet. The Finance module is currently read-only and does not store attachments.',
                      )
                    }
                    className="w-full py-2 rounded-xl text-xs font-bold bg-slate-900 text-white hover:bg-slate-800 transition-colors flex items-center justify-center gap-1.5"
                  >
                    <Download size={13} /> Download Receipt
                  </button>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
