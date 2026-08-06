'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { DashboardShell } from '@/components/layout/DashboardShell';
import { PageContainer } from '@/components/layout/PageContainer';
import { CreditCard, Store, ArrowRight, CheckCircle2 } from 'lucide-react';

export default function RedirectSalesPage() {
  const router = useRouter();

  useEffect(() => {
    const timer = setTimeout(() => {
      router.push('/sales');
    }, 4000);
    return () => clearTimeout(timer);
  }, [router]);

  return (
    <DashboardShell pageTitle="External POS Notice">
      <PageContainer
        title="In-Store Checkout Redirect"
        description="Mercibon Ventures uses external POS terminal hardware for all sales transactions."
      >
        <div className="max-w-2xl mx-auto my-8 bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-xl space-y-6 text-center">
          <div className="w-16 h-16 bg-emerald-100 text-emerald-700 rounded-2xl flex items-center justify-center mx-auto shadow-inner">
            <CreditCard className="w-8 h-8" />
          </div>

          <div className="space-y-2">
            <span className="text-[10px] font-bold uppercase tracking-widest bg-emerald-100 text-emerald-800 px-3 py-1 rounded-full border border-emerald-300">
              External POS System Connected
            </span>
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
              Internal Checkout POS Terminal Replaced
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed max-w-lg mx-auto">
              Mercibon Ventures processes all physical retail and wholesale transactions directly through external POS hardware (Moniepoint, OPay, and bank card terminals) at store counters.
            </p>
          </div>

          <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200/80 text-left text-xs space-y-2">
            <div className="font-extrabold text-slate-900 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>RBMS Business Management Functions Active:</span>
            </div>
            <ul className="list-disc list-inside text-slate-600 space-y-1 pl-1">
              <li>Centralized Sales History & Audit Ledgers</li>
              <li>Multi-Unit Inventory Stock Synchronization</li>
              <li>Debtor Credit Account Tracking & Collections</li>
              <li>Consolidated Financial Analytics & Profit & Loss Reports</li>
            </ul>
          </div>

          <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              href="/sales"
              className="w-full sm:w-auto px-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs rounded-xl transition-all shadow-md flex items-center justify-center gap-2"
            >
              <span>Go to Sales Management Hub</span>
              <ArrowRight className="w-4 h-4" />
            </Link>

            <Link
              href="/sales/history"
              className="w-full sm:w-auto px-5 py-3 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs rounded-xl transition-colors flex items-center justify-center gap-2"
            >
              <span>View Sales History Ledger</span>
            </Link>
          </div>

          <p className="text-[11px] text-slate-400 italic">
            Auto-redirecting to Sales Management Hub in 4 seconds...
          </p>
        </div>
      </PageContainer>
    </DashboardShell>
  );
}
