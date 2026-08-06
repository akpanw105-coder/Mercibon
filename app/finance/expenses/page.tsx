'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { getExpenseEntries, getFinanceSummary } from '@/lib/finance-actions';
import { FinanceHeader } from '@/components/finance/finance-header';
import { ExpenseFilter } from '@/components/finance/expense-filter';
import { ExpenseTable } from '@/components/finance/expense-table';
import { FinanceSummaryCard } from '@/components/finance/finance-summary-card';
import type { FinanceEntryView } from '@/lib/finance-view';
import { Receipt, Plus, CheckCircle2, Clock, Loader2, AlertTriangle, RotateCcw } from 'lucide-react';

type SortOption = 'recent' | 'amount-desc' | 'amount-asc' | 'date-desc' | 'date-asc';

export default function ExpensesDirectoryPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState('ALL');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('recent');

  const [expenses, setExpenses] = useState<FinanceEntryView[]>([]);
  const [total, setTotal] = useState(0);
  const [monthlyExpenses, setMonthlyExpenses] = useState(0);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  const load = async () => {
    setLoading(true);
    setLoadError('');

    const [entriesResult, summaryResult] = await Promise.all([
      getExpenseEntries({ pageSize: 100, sortBy: 'recent' }),
      getFinanceSummary(),
    ]);

    if (entriesResult.error) {
      setLoadError(entriesResult.error.message);
      setLoading(false);
      return;
    }

    setExpenses(entriesResult.data.items ?? []);
    setTotal(entriesResult.data.totalItems ?? 0);
    setMonthlyExpenses(summaryResult.error ? 0 : (summaryResult.data?.monthlyExpenses ?? 0));
    setLoading(false);
  };

  useEffect(() => {
    void load();
  }, []);

  const filteredExpenses = expenses.filter((exp) => {
    const matchesSearch =
      (exp.referenceId ?? '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (exp.id ?? '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (exp.description ?? '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (exp.accountName ?? '').toLowerCase().includes(searchTerm.toLowerCase());

    const matchesCategory = selectedCategory === 'ALL' || exp.category === selectedCategory;
    const matchesPayment =
      selectedPaymentMethod === 'ALL' || exp.paymentMethod === selectedPaymentMethod;

    const txDate = exp.transactionDate ? exp.transactionDate.slice(0, 10) : '';
    const matchesFromDate = !fromDate || txDate >= fromDate;
    const matchesToDate = !toDate || txDate <= toDate;

    return matchesSearch && matchesCategory && matchesPayment && matchesFromDate && matchesToDate;
  });

  const sortedExpenses = [...filteredExpenses].sort((a, b) => {
    switch (sortBy) {
      case 'amount-desc':
        return b.signedAmount - a.signedAmount;
      case 'amount-asc':
        return a.signedAmount - b.signedAmount;
      case 'date-desc':
        return (b.transactionDate ?? '').localeCompare(a.transactionDate ?? '');
      case 'date-asc':
        return (a.transactionDate ?? '').localeCompare(b.transactionDate ?? '');
      default:
        return 0;
    }
  });

  const totalExpenseAmount = filteredExpenses.reduce((acc, item) => acc + Math.abs(item.signedAmount), 0);

  const resetFilters = () => {
    setSearchTerm('');
    setSelectedCategory('ALL');
    setSelectedPaymentMethod('ALL');
    setFromDate('');
    setToDate('');
    setSortBy('recent');
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
      <FinanceHeader
        title="Operational Expense Directory"
        description="Search, filter, categorize, and approve operational disbursements for Mercibon Ventures."
        currentTab="expenses"
      />

      {/* Loading state */}
      {loading && (
        <div className="flex items-center justify-center py-16">
          <Loader2 className="animate-spin text-emerald-600" size={28} />
        </div>
      )}

      {/* Error state */}
      {!loading && loadError && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-bold flex items-center justify-between gap-3">
          <span className="flex items-center gap-2">
            <AlertTriangle size={16} /> Failed to load expense entries: {loadError}
          </span>
          <button
            onClick={load}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-600 text-white hover:bg-rose-700 transition-colors"
          >
            <RotateCcw size={13} /> Retry
          </button>
        </div>
      )}

      {/* Content */}
      {!loading && !loadError && (
        <>
          {/* KPI Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <FinanceSummaryCard
              title="Total Filtered Expenses"
              value={`₦${totalExpenseAmount.toLocaleString()}`}
              subtitle={`Across ${filteredExpenses.length} expense vouchers`}
              icon={Receipt}
              variant="slate"
            />
            <FinanceSummaryCard
              title="Expenses This Month"
              value={`₦${monthlyExpenses.toLocaleString()}`}
              subtitle="Current month total OPEX"
              icon={CheckCircle2}
              variant="emerald"
            />
            <FinanceSummaryCard
              title="Recorded Vouchers"
              value={`${filteredExpenses.length} Vouchers`}
              subtitle="Entries on this page"
              icon={Clock}
              variant="amber"
            />
          </div>

          {/* Main Section */}
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-extrabold text-slate-900">Expense Ledger Entries</h2>
                <p className="text-xs text-slate-500">
                  Displaying {filteredExpenses.length} of {total} total recorded vouchers
                </p>
              </div>

              <Link
                href="/finance/expenses/new"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-emerald-600 text-white shadow-sm hover:bg-emerald-700 transition-colors"
              >
                <Plus size={15} /> Log New Expense
              </Link>
            </div>

            {/* Filters */}
            <ExpenseFilter
              searchTerm={searchTerm}
              onSearchChange={setSearchTerm}
              selectedCategory={selectedCategory}
              onCategoryChange={setSelectedCategory}
              selectedPaymentMethod={selectedPaymentMethod}
              onPaymentMethodChange={setSelectedPaymentMethod}
              fromDate={fromDate}
              onFromDateChange={setFromDate}
              toDate={toDate}
              onToDateChange={setToDate}
              sortBy={sortBy}
              onSortChange={(val) => setSortBy(val as SortOption)}
              onReset={resetFilters}
            />

            {/* Expense Table / Grid View */}
            <ExpenseTable expenses={sortedExpenses} />
          </div>
        </>
      )}
    </div>
  );
}
