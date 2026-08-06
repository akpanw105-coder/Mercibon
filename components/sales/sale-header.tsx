import React from 'react';
import Link from 'next/link';
import { History, BarChart3, ArrowLeft, Store, CreditCard } from 'lucide-react';

interface SaleHeaderProps {
  title: string;
  description: string;
  backHref?: string;
  actionButtons?: React.ReactNode;
}

export function SaleHeader({
  title,
  description,
  backHref,
  actionButtons,
}: SaleHeaderProps) {
  return (
    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/80 shadow-sm">
      <div className="space-y-1">
        {backHref && (
          <Link
            href={backHref}
            className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-slate-900 transition-colors mb-1"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back</span>
          </Link>
        )}

        <div className="flex items-center gap-2">
          <Store className="w-5 h-5 text-emerald-600 shrink-0" />
          <h1 className="text-lg sm:text-xl font-black text-slate-900 tracking-tight">
            {title}
          </h1>
        </div>
        <p className="text-xs text-slate-500 max-w-2xl">{description}</p>
      </div>

      <div className="flex flex-wrap items-center gap-2 shrink-0">
        {actionButtons ? (
          actionButtons
        ) : (
          <>
            <Link
              href="/sales/history"
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-all shadow-sm flex items-center gap-1.5"
            >
              <History className="w-4 h-4" />
              <span>Sales History Ledger</span>
            </Link>

            <Link
              href="/reports"
              className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-bold transition-colors flex items-center gap-1.5"
            >
              <BarChart3 className="w-3.5 h-3.5 text-slate-600" />
              <span>Sales Analytics</span>
            </Link>
          </>
        )}
      </div>
    </div>
  );
}
