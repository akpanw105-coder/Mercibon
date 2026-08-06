'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  getCashbook,
  getFinanceSummary,
  getLedger,
  getMonthlySummary,
  getTopExpenseCategories,
} from '@/lib/finance-actions';
import { FinanceHeader } from '@/components/finance/finance-header';
import { FinanceSummaryCard } from '@/components/finance/finance-summary-card';
import { FinancialMetricCard } from '@/components/finance/financial-metric-card';
import { CashSummaryCard } from '@/components/finance/cash-summary-card';
import { BankSummaryCard } from '@/components/finance/bank-summary-card';
import { IncomeExpenseChart } from '@/components/finance/income-expense-chart';
import { RecentFinancialActivity } from '@/components/finance/recent-financial-activity';
import type {
  BankAccountView,
  CashbookView,
  FinanceSummaryView,
  LedgerEntryView,
  MonthlySummaryView,
  TopExpenseCategoryView,
} from '@/lib/finance-view';
import {
  Wallet,
  Building2,
  TrendingUp,
  Receipt,
  DollarSign,
  Truck,
  Fuel,
  Boxes,
  Users,
  CreditCard,
  ArrowRight,
  ShoppingBag,
  Loader2,
  AlertTriangle,
  RotateCcw,
} from 'lucide-react';

function toMillion(value: number): string {
  const safe = Number.isFinite(value) ? value : 0;
  return `₦${(safe / 1000000).toFixed(2)}M`;
}

export default function FinanceDashboardPage() {
  const [summary, setSummary] = useState<FinanceSummaryView | null>(null);
  const [monthly, setMonthly] = useState<MonthlySummaryView | null>(null);
  const [categories, setCategories] = useState<TopExpenseCategoryView[]>([]);
  const [ledger, setLedger] = useState<LedgerEntryView[]>([]);
  const [cashbook, setCashbook] = useState<CashbookView | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  const load = async () => {
    setLoading(true);
    setLoadError('');

    const [summaryResult, monthlyResult, categoriesResult, ledgerResult, cashbookResult] =
      await Promise.all([
        getFinanceSummary(),
        getMonthlySummary({ count: 6 }),
        getTopExpenseCategories({}, 8),
        getLedger(12),
        getCashbook({ pageSize: 1, sortBy: 'recent' }),
      ]);

    if (summaryResult.error) {
      setLoadError(summaryResult.error.message);
      setLoading(false);
      return;
    }

    setSummary(summaryResult.data);
    setMonthly(monthlyResult.error ? null : monthlyResult.data);
    setCategories(categoriesResult.error ? [] : (categoriesResult.data ?? []));
    setLedger(ledgerResult.error ? [] : (ledgerResult.data ?? []));
    setCashbook(cashbookResult.error ? null : cashbookResult.data);
    setLoading(false);
  };

  useEffect(() => {
    void load();
  }, []);

  const bankAccount: BankAccountView | null = summary
    ? {
        id: 'bank-consolidated',
        bankName: 'Corporate Bank Accounts',
        accountType: 'Consolidated Balance',
        accountNumberMasked: null,
        accountName: 'Mercibon Ventures Ltd',
        balance: summary.bankBalance,
        isDefault: true,
      }
    : null;

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
      <FinanceHeader
        title="Finance & Expenses Overview"
        description="Comprehensive financial ledgers, cashflow management, bank balances, and expense tracking for Mercibon Ventures."
        currentTab="overview"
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
            <AlertTriangle size={16} /> Failed to load finance summary: {loadError}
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
      {!loading && !loadError && summary && (
        <>
          {/* Main KPI Cards Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <FinanceSummaryCard
              title="Cash Available in Shop"
              value={`₦${summary.cashBalance.toLocaleString()}`}
              subtitle="Physical cash vault balance"
              icon={Wallet}
              variant="emerald"
            />
            <FinanceSummaryCard
              title="Total Bank Balance"
              value={toMillion(summary.bankBalance)}
              subtitle="Consolidated corporate balance"
              icon={Building2}
              variant="blue"
            />
            <FinanceSummaryCard
              title="Today's Income"
              value={`₦${summary.todayIncome.toLocaleString()}`}
              subtitle="Daily sales & recovery intake"
              icon={TrendingUp}
              variant="emerald"
            />
            <FinanceSummaryCard
              title="Today's Expenses"
              value={`₦${summary.todayExpenses.toLocaleString()}`}
              subtitle="Operational expenses logged"
              icon={Receipt}
              variant="rose"
            />
          </div>

          {/* Monthly & Net Profit Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <FinanceSummaryCard
              title="Monthly Income"
              value={toMillion(summary.monthlyIncome)}
              subtitle="Current Month Total Revenue"
              icon={DollarSign}
              variant="indigo"
            />
            <FinanceSummaryCard
              title="Monthly Expenses"
              value={toMillion(summary.monthlyExpenses)}
              subtitle="Current Month Total OPEX"
              icon={Receipt}
              variant="purple"
            />
            <FinanceSummaryCard
              title="Gross Profit (MTD)"
              value={toMillion(summary.grossProfitMonth)}
              subtitle="Trading profit after COGS"
              icon={TrendingUp}
              variant="emerald"
            />
            <FinanceSummaryCard
              title="Net Profit (MTD)"
              value={toMillion(summary.monthlyNetProfit)}
              subtitle="Net profit after all expenses"
              icon={TrendingUp}
              variant="emerald"
            />
          </div>

          {/* Mercibon Special Business Financial Widgets */}
          <div className="space-y-3">
            <h3 className="text-xs font-black uppercase tracking-wider text-slate-500">
              Mercibon Business Financial Widgets
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
              <FinancialMetricCard
                label="Inventory Value"
                amount={summary.totalInventoryValuation}
                badge="Stock Valuation"
                icon={Boxes}
                subtext="Current warehouse stock"
                colorScheme="blue"
              />
              <FinancialMetricCard
                label="Customer Debts"
                amount={summary.outstandingReceivables}
                badge="Debtors"
                icon={Users}
                subtext="Receivables owed to shop"
                colorScheme="amber"
              />
              <FinancialMetricCard
                label="Supplier Money Owed"
                amount={summary.outstandingPayables}
                badge="Payables"
                icon={CreditCard}
                subtext="Vendor credit balances"
                colorScheme="rose"
              />
              <FinancialMetricCard
                label="Transport Cost (MTD)"
                amount={summary.transportCostMonth}
                badge="Logistics"
                icon={Truck}
                subtext="Trailer freight charges"
                colorScheme="slate"
              />
              <FinancialMetricCard
                label="Fuel Cost (MTD)"
                amount={summary.fuelCostMonth}
                badge="Power & Fuel"
                icon={Fuel}
                subtext="Gen fuel & van diesel"
                colorScheme="slate"
              />
              <FinancialMetricCard
                label="Daily Purchases"
                amount={summary.dailyPurchasesSummary}
                badge="PO Today"
                icon={ShoppingBag}
                subtext="Stock procurement value"
                colorScheme="emerald"
              />
            </div>
          </div>

          {/* Cash Vault & Bank Accounts Summary Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-5">
              <CashSummaryCard
                cashAvailable={summary.cashBalance}
                cashInToday={summary.todayIncome}
                cashOutToday={summary.todayExpenses}
                openingBalance={cashbook?.openingBalance ?? 0}
              />
            </div>

            <div className="lg:col-span-7 space-y-3">
              <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                <h3 className="text-xs font-extrabold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                  <Building2 size={16} className="text-emerald-600" /> Bank Accounts Breakdown
                </h3>
                <Link
                  href="/finance/bank"
                  className="text-xs font-bold text-emerald-700 hover:underline flex items-center gap-1"
                >
                  View All Banks <ArrowRight size={13} />
                </Link>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {bankAccount && <BankSummaryCard account={bankAccount} />}
              </div>
            </div>
          </div>

          {/* Interactive Charts Section */}
          <IncomeExpenseChart
            monthly={monthly?.points ?? []}
            categories={categories}
          />

          {/* Recent Activity Ledger */}
          <RecentFinancialActivity entries={ledger} />
        </>
      )}
    </div>
  );
}
