'use client';

import React from 'react';
import Link from 'next/link';
import { ShoppingBag, Plus, History, PackageCheck, ArrowLeft, RefreshCw } from 'lucide-react';

interface PurchaseHeaderProps {
  title?: string;
  description?: string;
  backHref?: string;
  showActions?: boolean;
  currentTab?: 'dashboard' | 'new' | 'details' | 'receive' | 'history';
}

export function PurchaseHeader({
  title = 'Purchases & Stock Receiving',
  description = 'Manage supplier purchase orders, goods receiving notes (GRN), and procurement ledgers.',
  backHref,
  showActions = true,
  currentTab = 'dashboard',
}: PurchaseHeaderProps) {
  return (
    <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between border-b border-slate-200/80 pb-5 mb-6">
      <div className="space-y-1">
        {backHref && (
          <Link
            href={backHref}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-emerald-700 transition-colors mb-1"
          >
            <ArrowLeft size={14} /> Back to Purchases
          </Link>
        )}
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-slate-900 text-emerald-400 shadow-sm">
            <ShoppingBag size={22} />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900">{title}</h1>
            <p className="text-xs sm:text-sm text-slate-500">{description}</p>
          </div>
        </div>
      </div>

      {showActions && (
        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          {currentTab !== 'history' && (
            <Link
              href="/purchases/history"
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold bg-white text-slate-700 border border-slate-300 shadow-sm hover:bg-slate-50 hover:border-slate-400 transition-all"
            >
              <History size={15} className="text-slate-500" />
              <span>Purchase History</span>
            </Link>
          )}

          {currentTab !== 'new' && (
            <Link
              href="/purchases/new"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold bg-emerald-600 text-white shadow-sm hover:bg-emerald-700 active:scale-[0.98] transition-all"
            >
              <Plus size={16} />
              <span>New Purchase Order</span>
            </Link>
          )}

          <button
            onClick={() => window.location.reload()}
            className="inline-flex items-center justify-center p-2 rounded-lg text-slate-500 hover:text-slate-700 hover:bg-slate-100 border border-slate-200 transition-colors"
            title="Refresh Data"
          >
            <RefreshCw size={15} />
          </button>
        </div>
      )}
    </div>
  );
}
