'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { DashboardShell } from '@/components/layout/DashboardShell';
import { PageContainer } from '@/components/layout/PageContainer';
import { SaleHeader } from '@/components/sales/sale-header';
import { SaleSummary } from '@/components/sales/sale-summary';
import { SalesTable } from '@/components/sales/sales-table';
import { ReceiptPreview } from '@/components/sales/receipt-preview';
import { getSalesSummary, getRecentSales, getSaleDetail } from '@/lib/sales-actions';
import type { SalesSummaryView, SaleListItemView, SaleView } from '@/lib/sales-view';
import {
  Store,
  ArrowRight,
  TrendingUp,
  ShieldCheck,
  CreditCard,
  FileSpreadsheet,
  CheckCircle2,
  Loader2,
} from 'lucide-react';

export default function SalesOverviewPage() {
  const [summary, setSummary] = useState<SalesSummaryView | null>(null);
  const [recentSales, setRecentSales] = useState<SaleListItemView[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [receipt, setReceipt] = useState<SaleView | null>(null);
  const [receiptLoading, setReceiptLoading] = useState(false);
  const [receiptError, setReceiptError] = useState('');

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError('');

    Promise.all([getSalesSummary(), getRecentSales(8)])
      .then(([summaryResult, recentResult]) => {
        if (cancelled) return;
        const errors: string[] = [];
        if (summaryResult.error) {
          errors.push(summaryResult.error.message);
        } else {
          setSummary(summaryResult.data);
        }
        if (recentResult.error) {
          errors.push(recentResult.error.message);
        } else {
          setRecentSales(recentResult.data);
        }
        setError(errors.join(' '));
      })
      .catch(() => {
        if (!cancelled) setError('Failed to load the sales dashboard.');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const handleViewReceipt = async (sale: SaleListItemView) => {
    setReceiptLoading(true);
    setReceiptError('');
    setReceipt(null);
    const result = await getSaleDetail(sale.id);
    if (result.error) {
      setReceiptError(result.error.message);
    } else {
      setReceipt(result.data);
    }
    setReceiptLoading(false);
  };

  return (
    <DashboardShell pageTitle="Sales Management">
      <PageContainer
        title="Sales Management Hub"
        description="Monitor daily sales performance, transaction ledgers, customer credit tracking, and sales analytics"
      >
        <div className="space-y-6">
          {/* Header */}
          <SaleHeader
            title="Sales Management & Audit Hub"
            description="Centralized oversight for all in-store retail & wholesale sales, payment settlements, debtor receivables, and sales ledgers."
          />

          {/* External POS Integration Information Card */}
          <div className="bg-gradient-to-br from-slate-900 via-emerald-950 to-slate-900 text-white rounded-2xl p-5 sm:p-6 shadow-md border border-emerald-800/40 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-80 h-80 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

            <div className="relative z-10 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
                <div className="flex items-center gap-2">
                  <span className="p-1.5 bg-emerald-500/20 text-emerald-400 rounded-lg border border-emerald-500/30">
                    <CreditCard className="w-4 h-4" />
                  </span>
                  <h2 className="text-base font-black tracking-tight text-white">
                    External POS Integration Notice
                  </h2>
                </div>
                <span className="text-[10px] font-bold uppercase tracking-wider bg-emerald-500/20 px-2.5 py-1 rounded-full text-emerald-300 border border-emerald-500/40 flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                  External Terminals Active
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs leading-relaxed text-slate-300">
                <div className="space-y-1 bg-slate-800/60 p-3.5 rounded-xl border border-slate-700/60">
                  <div className="font-extrabold text-white flex items-center gap-1.5">
                    <Store className="w-3.5 h-3.5 text-emerald-400" />
                    In-Store Checkout Operations
                  </div>
                  <p className="text-slate-300">
                    Mercibon Ventures processes physical transactions using dedicated external Point of Sale (POS) hardware (e.g. Moniepoint, OPay, and bank card terminals) at retail tills.
                  </p>
                </div>

                <div className="space-y-1 bg-slate-800/60 p-3.5 rounded-xl border border-slate-700/60">
                  <div className="font-extrabold text-white flex items-center gap-1.5">
                    <TrendingUp className="w-3.5 h-3.5 text-emerald-400" />
                    Central Business Management
                  </div>
                  <p className="text-slate-300">
                    This RBMS platform acts as the master management hub — recording sales receipts, updating multi-unit inventory balances (Bags, Crates, Mudus, Litres), and syncing financial ledgers.
                  </p>
                </div>

                <div className="space-y-1 bg-slate-800/60 p-3.5 rounded-xl border border-slate-700/60">
                  <div className="font-extrabold text-white flex items-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                    Audit & Debtors Control
                  </div>
                  <p className="text-slate-300">
                    Track daily sales performance, inspect transaction audit trails, oversee customer credit balances, and export financial summaries seamlessly.
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  href="/sales/history"
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold transition-all shadow-sm flex items-center gap-1.5"
                >
                  <FileSpreadsheet className="w-3.5 h-3.5" />
                  <span>View Sales History Ledger</span>
                </Link>

                <Link
                  href="/customers/debtors"
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5"
                >
                  <CreditCard className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Outstanding Debtors Ledger</span>
                </Link>

                <Link
                  href="/reports"
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5"
                >
                  <TrendingUp className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Sales Analytics & Reports</span>
                </Link>
              </div>
            </div>
          </div>

          {loading ? (
            <div className="bg-white rounded-2xl p-10 border border-slate-200/80 text-center">
              <Loader2 className="w-6 h-6 text-emerald-600 animate-spin mx-auto" />
              <p className="text-xs text-slate-500 font-bold mt-3">Loading sales overview...</p>
            </div>
          ) : (
            <>
              {error && (
                <div className="bg-rose-50 border border-rose-200 text-rose-800 rounded-2xl px-4 py-3 text-xs font-bold">
                  {error}
                </div>
              )}

              {/* High-Level Sales KPIs */}
              <div className="space-y-2">
                <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Today's Performance Metrics
                </h2>
                <SaleSummary summary={summary} />
              </div>

              {/* Recent Sales Ledger Section */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <TrendingUp className="w-5 h-5 text-emerald-600" />
                    <h2 className="text-sm font-bold text-slate-900 tracking-tight">
                      Recent Sales Ledger Transactions
                    </h2>
                  </div>
                  <Link
                    href="/sales/history"
                    className="text-xs font-bold text-emerald-700 hover:text-emerald-800 hover:underline flex items-center gap-1"
                  >
                    <span>View Full Sales History Ledger</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>

                <SalesTable sales={recentSales} onViewReceipt={handleViewReceipt} />
              </div>
            </>
          )}
        </div>

        {/* Modal Receipt Preview Overlay */}
        {(receipt || receiptLoading) && (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 overflow-y-auto">
            <div className="w-full max-w-md max-h-[90vh]">
              {receiptLoading ? (
                <div className="bg-white rounded-2xl p-10 border border-slate-200/80 text-center">
                  <Loader2 className="w-6 h-6 text-emerald-600 animate-spin mx-auto" />
                  <p className="text-xs text-slate-500 font-bold mt-3">Loading receipt...</p>
                </div>
              ) : receiptError ? (
                <div className="bg-white rounded-2xl p-6 border border-slate-200/80 text-center space-y-3">
                  <p className="text-xs font-bold text-rose-700">{receiptError}</p>
                  <button
                    type="button"
                    onClick={() => setReceipt(null)}
                    className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition-colors"
                  >
                    Close
                  </button>
                </div>
              ) : receipt ? (
                <ReceiptPreview sale={receipt} onClose={() => setReceipt(null)} />
              ) : null}
            </div>
          </div>
        )}
      </PageContainer>
    </DashboardShell>
  );
}
