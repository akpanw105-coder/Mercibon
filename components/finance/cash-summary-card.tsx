'use client';

import React from 'react';
import { Wallet, ArrowDownLeft, ArrowUpRight, DollarSign, RefreshCw } from 'lucide-react';

interface CashSummaryCardProps {
  cashAvailable: number;
  cashInToday: number;
  cashOutToday: number;
  openingBalance: number;
}

export function CashSummaryCard({
  cashAvailable,
  cashInToday,
  cashOutToday,
  openingBalance,
}: CashSummaryCardProps) {
  return (
    <div className="p-5 rounded-2xl bg-gradient-to-br from-emerald-950 via-slate-900 to-emerald-900 text-white shadow-lg space-y-4 border border-emerald-800/40">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
            <Wallet size={20} />
          </div>
          <div>
            <h3 className="font-extrabold text-sm text-white">Shop Vault & Cash Drawer</h3>
            <p className="text-[11px] text-slate-400">Physical Cash On Hand at Mercibon</p>
          </div>
        </div>
        <span className="px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
          ● Live Cash Vault
        </span>
      </div>

      <div>
        <span className="text-xs font-semibold text-slate-300">Total Cash Available</span>
        <div className="text-3xl font-black text-emerald-400 tracking-tight mt-0.5">
          ₦{cashAvailable.toLocaleString()}
        </div>
      </div>

      {/* Breakdown Metrics Grid */}
      <div className="grid grid-cols-3 gap-2 pt-3 border-t border-slate-800/80 text-xs">
        <div className="p-2.5 rounded-xl bg-slate-900/60 border border-slate-800 space-y-0.5">
          <span className="text-[10px] text-slate-400 font-bold block uppercase">Opening</span>
          <span className="font-bold text-slate-200 text-xs">₦{openingBalance.toLocaleString()}</span>
        </div>

        <div className="p-2.5 rounded-xl bg-emerald-900/40 border border-emerald-800/50 space-y-0.5">
          <span className="text-[10px] text-emerald-300 font-bold flex items-center gap-0.5 uppercase">
            <ArrowDownLeft size={10} /> Cash In
          </span>
          <span className="font-black text-emerald-400 text-xs">
            +₦{cashInToday.toLocaleString()}
          </span>
        </div>

        <div className="p-2.5 rounded-xl bg-rose-950/40 border border-rose-800/50 space-y-0.5">
          <span className="text-[10px] text-rose-300 font-bold flex items-center gap-0.5 uppercase">
            <ArrowUpRight size={10} /> Cash Out
          </span>
          <span className="font-black text-rose-400 text-xs">
            -₦{cashOutToday.toLocaleString()}
          </span>
        </div>
      </div>
    </div>
  );
}
