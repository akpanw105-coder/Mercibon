'use client';

import React from 'react';
import { type LedgerEntryView } from '@/lib/finance-view';
import {
  ArrowDownLeft,
  ArrowUpRight,
  ArrowRightLeft,
  Clock,
  Inbox,
} from 'lucide-react';

interface RecentFinancialActivityProps {
  entries: readonly LedgerEntryView[];
}

export function RecentFinancialActivity({ entries }: RecentFinancialActivityProps) {
  return (
    <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-sm space-y-4">
      <div className="flex items-center justify-between border-b border-slate-100 pb-3">
        <div className="flex items-center gap-2">
          <Clock size={18} className="text-emerald-600" />
          <h3 className="font-extrabold text-sm text-slate-900">Recent Financial Ledger Activities</h3>
        </div>
        <span className="text-xs text-slate-400 font-medium">Live store logs</span>
      </div>

      {entries.length === 0 ? (
        <div className="py-10 flex flex-col items-center justify-center gap-2 text-slate-400">
          <Inbox size={28} />
          <p className="text-xs font-semibold">No ledger activity recorded yet.</p>
        </div>
      ) : (
        <div className="divide-y divide-slate-100">
          {entries.map((entry) => {
            const isIncome = entry.signedAmount >= 0;
            const Icon =
              entry.entryType === 'TRANSFER'
                ? ArrowRightLeft
                : isIncome
                  ? ArrowDownLeft
                  : ArrowUpRight;
            const title = entry.description || entry.entryTypeLabel;
            const subtitle =
              entry.referenceId && entry.referenceType
                ? `${entry.accountName} • ${entry.referenceType} ${entry.referenceId}`
                : entry.referenceId
                  ? `${entry.accountName} • ${entry.referenceId}`
                  : entry.accountName;

            return (
              <div
                key={entry.id}
                className="py-3 flex items-center justify-between gap-3 hover:bg-slate-50/60 transition-colors rounded-xl px-2"
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`p-2.5 rounded-xl border ${
                      isIncome
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        : 'bg-rose-50 text-rose-700 border-rose-200'
                    }`}
                  >
                    <Icon size={16} />
                  </div>
                  <div>
                    <h4 className="font-bold text-xs text-slate-900">{title}</h4>
                    <p className="text-[11px] text-slate-500">{subtitle}</p>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <div
                    className={`font-black text-xs ${
                      isIncome ? 'text-emerald-700' : 'text-slate-900'
                    }`}
                  >
                    {isIncome ? '+' : '-'}₦{Math.abs(entry.signedAmount).toLocaleString()}
                  </div>
                  <div className="text-[10px] text-slate-400 font-mono">{entry.dateLabel}</div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
