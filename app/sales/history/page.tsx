'use client';

import React, { useState, useEffect } from 'react';
import { DashboardShell } from '@/components/layout/DashboardShell';
import { PageContainer } from '@/components/layout/PageContainer';
import { SaleHeader } from '@/components/sales/sale-header';
import { SaleSummary } from '@/components/sales/sale-summary';
import { SalesFilter } from '@/components/sales/sales-filter';
import { SalesTable } from '@/components/sales/sales-table';
import { ReceiptPreview } from '@/components/sales/receipt-preview';
import { getSalesList, getSalesSummary, getSaleDetail } from '@/lib/sales-actions';
import type { SalesSummaryView, SaleListItemView, SaleView } from '@/lib/sales-view';
import type { PaginatedResult } from '@/lib/responses';
import { FileSpreadsheet, Loader2, ChevronLeft, ChevronRight } from 'lucide-react';

const PAGE_SIZE = 20;

export default function SalesHistoryPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('');
  const [status, setStatus] = useState('');
  const [sortBy, setSortBy] = useState('recent');
  const [page, setPage] = useState(1);

  const [result, setResult] = useState<PaginatedResult<SaleListItemView> | null>(null);
  const [summary, setSummary] = useState<SalesSummaryView | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [csvNotice, setCsvNotice] = useState('');

  const [receipt, setReceipt] = useState<SaleView | null>(null);
  const [receiptLoading, setReceiptLoading] = useState(false);
  const [receiptError, setReceiptError] = useState('');

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(searchTerm), 300);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, paymentMethod, status, sortBy]);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError('');

    getSalesList({
      page,
      pageSize: PAGE_SIZE,
      search: debouncedSearch || undefined,
      status: status || undefined,
      paymentMethod: paymentMethod || undefined,
      sortBy: sortBy || undefined,
    })
      .then((listResult) => {
        if (cancelled) return;
        if (listResult.error) {
          setError(listResult.error.message);
        } else {
          setResult(listResult.data);
        }
      })
      .catch(() => {
        if (!cancelled) setError('Failed to load the sales history ledger.');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [page, debouncedSearch, paymentMethod, status, sortBy]);

  useEffect(() => {
    let cancelled = false;
    getSalesSummary()
      .then((summaryResult) => {
        if (cancelled) return;
        if (!summaryResult.error) setSummary(summaryResult.data);
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, []);

  const handleResetFilters = () => {
    setSearchTerm('');
    setPaymentMethod('');
    setStatus('');
    setSortBy('recent');
    setPage(1);
  };

  const handleExportCSV = () => {
    const rows = result?.items ?? [];
    if (rows.length === 0) {
      setCsvNotice('No rows to export — the ledger is empty for the current filters.');
      return;
    }

    const header = [
      'Invoice',
      'Customer',
      'Customer Type',
      'Payment Method',
      'Status',
      'Net Amount',
      'Amount Paid',
      'Balance Due',
      'Items',
      'Units',
      'Date',
    ];
    const lines = rows.map((s) => [
      s.invoiceNumber,
      s.customerName,
      s.customerType,
      s.paymentMethodLabel,
      s.statusLabel,
      s.netAmount,
      s.amountPaid,
      s.balanceDue,
      s.itemCount,
      s.units,
      s.dateLabel,
    ]);

    const csv = [header, ...lines]
      .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','))
      .join('\n');

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `sales-history-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    URL.revokeObjectURL(url);
    setCsvNotice(`Exported ${rows.length} sales records for the current page.`);
  };

  const handleViewReceipt = async (sale: SaleListItemView) => {
    setReceiptLoading(true);
    setReceiptError('');
    setReceipt(null);
    const detailResult = await getSaleDetail(sale.id);
    if (detailResult.error) {
      setReceiptError(detailResult.error.message);
    } else {
      setReceipt(detailResult.data);
    }
    setReceiptLoading(false);
  };

  const totalItems = result?.totalItems ?? 0;
  const totalPages = result?.totalPages ?? 1;
  const pageTotal = (result?.items ?? []).reduce((acc, s) => acc + s.netAmount, 0);

  return (
    <DashboardShell pageTitle="Sales History Ledger">
      <PageContainer
        title="Sales History & Audit Ledger"
        description="Comprehensive audit log of all completed, pending credit, and historical POS transactions"
      >
        <div className="space-y-6">
          <SaleHeader
            title="Sales History & Audit Ledger"
            description="Filter and inspect historical sales by invoice, payment channel, cashier, customer account, or credit status."
            backHref="/sales"
            actionButtons={
              <button
                type="button"
                onClick={handleExportCSV}
                className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition-all shadow-xs flex items-center gap-1.5"
              >
                <FileSpreadsheet className="w-4 h-4 text-emerald-400" />
                <span>Export Sales CSV</span>
              </button>
            }
          />

          <SaleSummary summary={summary} />

          {csvNotice && (
            <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-2xl px-4 py-3 text-xs font-bold">
              {csvNotice}
            </div>
          )}

          {/* Filter Bar */}
          <SalesFilter
            searchTerm={searchTerm}
            onSearchChange={setSearchTerm}
            paymentMethod={paymentMethod}
            onPaymentMethodChange={setPaymentMethod}
            status={status}
            onStatusChange={setStatus}
            sortBy={sortBy}
            onSortChange={setSortBy}
            onReset={handleResetFilters}
          />

          {loading && result === null ? (
            <div className="bg-white rounded-2xl p-10 border border-slate-200/80 text-center">
              <Loader2 className="w-6 h-6 text-emerald-600 animate-spin mx-auto" />
              <p className="text-xs text-slate-500 font-bold mt-3">Loading sales ledger...</p>
            </div>
          ) : (
            <>
              {loading && (
                <div className="flex items-center gap-2 text-xs font-bold text-slate-500 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2">
                  <Loader2 className="w-3.5 h-3.5 text-emerald-600 animate-spin" />
                  Updating ledger...
                </div>
              )}

              {error && (
                <div className="bg-rose-50 border border-rose-200 text-rose-800 rounded-2xl px-4 py-3 text-xs font-bold">
                  {error}
                </div>
              )}

              {/* Table Header Counter */}
              <div className="flex items-center justify-between text-xs text-slate-500 px-1">
                <span>
                  Showing <strong className="text-slate-900">{result?.items.length ?? 0}</strong> of{' '}
                  <strong className="text-slate-900">{totalItems}</strong> sales transactions
                </span>
                <span className="font-extrabold text-slate-900">
                  Page Total: <span className="text-emerald-700 font-mono">₦{pageTotal.toLocaleString()}</span>
                </span>
              </div>

              {/* Sales Table */}
              <SalesTable sales={result?.items ?? []} onViewReceipt={handleViewReceipt} />

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex items-center justify-between bg-white rounded-2xl p-3 border border-slate-200/80 shadow-sm">
                  <span className="text-xs text-slate-500">
                    Page <strong className="text-slate-900">{page}</strong> of {totalPages}
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setPage((p) => Math.max(1, p - 1))}
                      disabled={page <= 1}
                      className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 disabled:opacity-40 text-xs font-bold rounded-lg flex items-center gap-1 transition-colors"
                    >
                      <ChevronLeft className="w-3.5 h-3.5" />
                      Prev
                    </button>
                    <button
                      type="button"
                      onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                      disabled={page >= totalPages}
                      className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 disabled:opacity-40 text-xs font-bold rounded-lg flex items-center gap-1 transition-colors"
                    >
                      Next
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        {/* Modal Receipt Preview Overlay */}
        {(receipt || receiptLoading) && (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
            <div className="w-full max-w-md">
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
