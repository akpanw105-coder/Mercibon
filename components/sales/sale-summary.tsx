import React from 'react';
import { SalesStatCard } from './sales-stat-card';
import type { SalesSummaryView } from '@/lib/sales-view';

interface SaleSummaryProps {
  summary: SalesSummaryView | null;
}

const naira = (value: number) => `₦${value.toLocaleString()}`;

export function SaleSummary({ summary }: SaleSummaryProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7 gap-3 sm:gap-4">
      <SalesStatCard
        title="Today's Sales"
        value={summary ? naira(summary.todaySalesTotal) : '—'}
        subtitle="Gross revenue"
        iconType="today"
      />

      <SalesStatCard
        title="Transactions"
        value={summary?.todayTransactionsCount ?? '—'}
        subtitle="Completed orders"
        iconType="transactions"
      />

      <SalesStatCard
        title="Average Order"
        value={summary ? naira(summary.averageSaleValue) : '—'}
        subtitle="Per transaction"
        iconType="average"
      />

      <SalesStatCard
        title="Credit Sales"
        value={summary ? naira(summary.creditSalesTotal) : '—'}
        subtitle="Trade receivables"
        iconType="credit"
      />

      <SalesStatCard
        title="Cash Received"
        value={summary ? naira(summary.cashSalesTotal) : '—'}
        subtitle="Physical register"
        iconType="cash"
      />

      <SalesStatCard
        title="Bank Transfer"
        value={summary ? naira(summary.bankTransferSalesTotal) : '—'}
        subtitle="Direct deposits"
        iconType="transfer"
      />

      <SalesStatCard
        title="POS Card"
        value={summary ? naira(summary.posCardSalesTotal) : '—'}
        subtitle="Card terminals"
        iconType="pos"
      />
    </div>
  );
}
