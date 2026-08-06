'use client';

import React from 'react';
import { type FinanceEntryView } from '@/lib/finance-view';
import { ArrowDownLeft, ArrowUpRight, ArrowRightLeft, Building2, CheckCircle2, Inbox } from 'lucide-react';

interface BankTransactionTableProps {
  transactions: readonly FinanceEntryView[];
}

function toBankTypeLabel(tx: FinanceEntryView): 'DEPOSIT' | 'TRANSFER' | 'WITHDRAWAL' {
  if (tx.entryType === 'TRANSFER') {
    return 'TRANSFER';
  }
  if (tx.entryType === 'INCOME' || tx.entryType === 'DEBT_PAYMENT') {
    return 'DEPOSIT';
  }
  return 'WITHDRAWAL';
}

export function BankTransactionTable({ transactions }: BankTransactionTableProps) {
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm space-y-3">
      <div className="p-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Building2 size={18} className="text-emerald-600" />
          <h3 className="font-extrabold text-xs uppercase tracking-wider text-slate-700">
            Bank Transactions & Wire Clearance Log
          </h3>
        </div>
        <span className="text-xs text-slate-500 font-medium">{transactions.length} transactions</span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="bg-slate-100/70 border-b border-slate-200 text-[10px] uppercase font-bold text-slate-600">
              <th className="py-3 px-4">Date</th>
              <th className="py-3 px-4">Bank</th>
              <th className="py-3 px-4">Ref Number</th>
              <th className="py-3 px-4">Type</th>
              <th className="py-3 px-4">Description & Counterparty</th>
              <th className="py-3 px-4 text-center">Status</th>
              <th className="py-3 px-4 text-right">Amount (₦)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 font-medium text-slate-800">
            {transactions.map((tx) => {
              const bankType = toBankTypeLabel(tx);
              const isDeposit = bankType === 'DEPOSIT';
              const isTransfer = bankType === 'TRANSFER';
              const reference = tx.referenceId ?? `FB-${tx.id.slice(0, 6).toUpperCase()}`;
              const party = tx.referenceType ?? tx.entryTypeLabel;

              return (
                <tr key={tx.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="py-3.5 px-4 font-mono text-[11px] text-slate-500 whitespace-nowrap">
                    {tx.dateLabel}
                  </td>
                  <td className="py-3.5 px-4 font-bold text-slate-900">{tx.accountName}</td>
                  <td className="py-3.5 px-4 font-mono font-bold text-slate-700">{reference}</td>
                  <td className="py-3.5 px-4">
                    <span
                      className={`inline-flex items-center gap-1 font-bold px-2.5 py-0.5 rounded-md text-[10px] ${
                        isDeposit
                          ? 'bg-emerald-100 text-emerald-800'
                          : isTransfer
                            ? 'bg-blue-100 text-blue-800'
                            : 'bg-rose-100 text-rose-800'
                      }`}
                    >
                      {isDeposit ? (
                        <ArrowDownLeft size={11} />
                      ) : isTransfer ? (
                        <ArrowRightLeft size={11} />
                      ) : (
                        <ArrowUpRight size={11} />
                      )}
                      {bankType}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 max-w-xs">
                    <div className="font-semibold text-slate-900 truncate">{tx.description}</div>
                    <div className="text-[10px] text-slate-400">Party: {party}</div>
                  </td>
                  <td className="py-3.5 px-4 text-center">
                    <span className="inline-flex items-center gap-1 font-bold text-[10px] px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                      <CheckCircle2 size={10} /> Cleared
                    </span>
                  </td>
                  <td
                    className={`py-3.5 px-4 text-right font-black text-sm ${
                      isDeposit ? 'text-emerald-700' : 'text-slate-900'
                    }`}
                  >
                    {tx.signedAmount >= 0 ? '+' : '-'}₦{Math.abs(tx.signedAmount).toLocaleString()}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>

        {transactions.length === 0 && (
          <div className="py-10 flex flex-col items-center justify-center gap-2 text-slate-400">
            <Inbox size={28} />
            <p className="text-xs font-semibold">No bank account activity recorded yet.</p>
          </div>
        )}
      </div>
    </div>
  );
}
