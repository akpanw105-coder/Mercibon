'use client';

import React, { useState } from 'react';
import { type BankAccountView } from '@/lib/finance-view';
import { Building2, CreditCard, Info, X } from 'lucide-react';

interface BankSummaryCardProps {
  account: BankAccountView;
  onTransfer?: () => void;
}

export function BankSummaryCard({ account, onTransfer }: BankSummaryCardProps) {
  const [notice, setNotice] = useState('');

  return (
    <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-sm space-y-4 flex flex-col justify-between hover:border-emerald-300 transition-colors">
      <div className="space-y-3">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2.5 rounded-xl bg-slate-900 text-emerald-400 font-bold">
              <Building2 size={20} />
            </div>
            <div>
              <h4 className="font-extrabold text-sm text-slate-900">{account.bankName}</h4>
              <p className="text-[11px] text-slate-500">{account.accountType}</p>
            </div>
          </div>
          {account.isDefault && (
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
              Primary Account
            </span>
          )}
        </div>

        <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
          <div className="text-[10px] font-bold uppercase text-slate-400 tracking-wider">
            ACCOUNT NUMBER & HOLDER
          </div>
          <div className="font-mono font-bold text-slate-900 text-sm">
            {account.accountNumberMasked ?? '••••  ••••  ••••  ••••'}
          </div>
          <div className="text-xs text-slate-600 font-medium">{account.accountName}</div>
        </div>

        <div>
          <span className="text-[11px] text-slate-400 font-semibold uppercase tracking-wider">
            Available Balance
          </span>
          <div className="text-2xl font-black text-emerald-700 tracking-tight mt-0.5">
            ₦{account.balance.toLocaleString()}
          </div>
        </div>
      </div>

      {notice && (
        <div className="bg-blue-50 border border-blue-200 text-blue-800 rounded-xl px-3 py-2 text-[11px] font-bold flex items-start justify-between gap-2">
          <span className="flex items-start gap-1.5">
            <Info className="w-3.5 h-3.5 shrink-0 mt-0.5" />
            {notice}
          </span>
          <button
            type="button"
            onClick={() => setNotice('')}
            className="p-0.5 text-blue-400 hover:text-blue-700 shrink-0"
            title="Dismiss"
          >
            <X className="w-3 h-3" />
          </button>
        </div>
      )}

      <div className="pt-2 border-t border-slate-100 flex gap-2 text-xs">
        <button
          onClick={() => setNotice('Statement export requires a write-enabled server action, which is not wired up yet. The Finance module is currently read-only.')}
          className="flex-1 py-2 rounded-xl font-bold bg-slate-100 text-slate-700 hover:bg-slate-200 transition-colors text-center"
        >
          View Statement
        </button>
        <button
          onClick={() => {
            if (onTransfer) {
              onTransfer();
            } else {
              setNotice('Supplier fund transfers are not wired up yet. The Finance module is currently read-only.');
            }
          }}
          className="flex-1 py-2 rounded-xl font-bold bg-emerald-600 text-white hover:bg-emerald-700 transition-colors text-center"
        >
          Transfer Funds
        </button>
      </div>
    </div>
  );
}
