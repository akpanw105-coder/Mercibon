'use client';

import React from 'react';
import Link from 'next/link';
import { DashboardShell } from '@/components/layout/DashboardShell';
import { PageContainer } from '@/components/layout/PageContainer';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Store,
  MapPin,
  CheckCircle2,
  Sparkles,
  RefreshCw,
  TrendingUp,
} from 'lucide-react';

import {
  summaryMetrics,
  commodityCards,
  recentSales,
  recentActivities,
  lowStockAlerts,
} from '@/lib/mock-dashboard-data';

import { SummaryCards } from '@/components/dashboard/summary-card';
import { QuickActions } from '@/components/dashboard/quick-actions';
import { SalesOverview } from '@/components/dashboard/sales-overview';
import { InventoryOverview } from '@/components/dashboard/inventory-overview';
import { CommodityCards } from '@/components/dashboard/commodity-card';
import { RecentSalesTable } from '@/components/dashboard/recent-sales-table';
import { ActivityFeed } from '@/components/dashboard/activity-feed';
import { LowStockAlertWidget } from '@/components/dashboard/low-stock-alert';
import { ExpenseSnapshotWidget } from '@/components/dashboard/expense-snapshot';
import { StaffSnapshotWidget } from '@/components/dashboard/staff-snapshot';

export default function DashboardPage() {
  return (
    <DashboardShell pageTitle="Executive Dashboard Overview">
      <PageContainer
        title="Mercibon Ventures — Executive Dashboard"
        description="Real-time retail & wholesale trade metrics, inventory valuation, and sales operations"
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="success" size="md" className="hidden sm:inline-flex">
              <CheckCircle2 className="w-3.5 h-3.5 mr-1" />
              Live System Active
            </Badge>
            <Button
              variant="outline"
              size="sm"
              onClick={() => alert('Refreshing dashboard mock state...')}
              className="gap-1.5"
            >
              <RefreshCw className="w-3.5 h-3.5 text-slate-500" />
              <span>Refresh Metrics</span>
            </Button>
            <Link href="/sales">
              <Button
                variant="primary"
                size="sm"
                className="gap-1.5"
              >
                <TrendingUp className="w-3.5 h-3.5" />
                <span>Sales Ledger</span>
              </Button>
            </Link>
          </div>
        }
      >
        {/* Top Depot Header Info Card */}
        <div className="bg-gradient-to-br from-slate-900 via-slate-800 to-slate-950 text-white rounded-3xl p-5 sm:p-6 shadow-xl border border-slate-800 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

          <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div className="space-y-2 max-w-2xl">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="success" size="sm" className="bg-emerald-500/20 text-emerald-300 border-emerald-500/30">
                  <Store className="w-3 h-3 mr-1" />
                  Mercibon Main Depot
                </Badge>
                <Badge variant="outline" size="sm" className="bg-slate-800/80 text-slate-300 border-slate-700">
                  <MapPin className="w-3 h-3 mr-1 text-emerald-400" />
                  Etim Edem Park, Calabar, Cross River State
                </Badge>
              </div>

              <h1 className="text-xl sm:text-2xl font-black tracking-tight text-white">
                Welcome back, Mercy Edet John 👋
              </h1>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                Here is your retail & wholesale trade snapshot for today. You have{' '}
                <strong className="text-amber-400">4 low stock alerts</strong> and{' '}
                <strong className="text-emerald-400">₦650,000</strong> in outstanding debtor credit.
              </p>
            </div>

            <div className="bg-slate-800/80 backdrop-blur border border-slate-700 p-3.5 rounded-2xl flex flex-col space-y-1.5 shrink-0 w-full sm:w-auto text-xs">
              <div className="text-slate-400 font-semibold flex items-center justify-between gap-4">
                <span>Depot Status</span>
                <span className="text-emerald-400 font-bold flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  Open & Trading
                </span>
              </div>
              <div className="text-white font-bold text-sm pt-1">
                External POS Integrated
              </div>
              <div className="text-[11px] text-slate-400 flex items-center justify-between gap-4 pt-1 border-t border-slate-700">
                <span>Currency: NGN (₦)</span>
                <span className="text-slate-300 font-semibold">WAC Costing</span>
              </div>
            </div>
          </div>
        </div>

        {/* 1. TOP SUMMARY CARDS */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Financial & Operational Metrics
            </h2>
            <span className="text-[11px] text-slate-500">Live Auto-Sync</span>
          </div>
          <SummaryCards metrics={summaryMetrics} />
        </div>

        {/* 2. QUICK ACTIONS */}
        <QuickActions />

        {/* 3. SALES OVERVIEW (Charts & Top Selling Products) */}
        <SalesOverview />

        {/* 4. LOW STOCK ALERTS CENTER */}
        <LowStockAlertWidget alerts={lowStockAlerts} />

        {/* 5. BUSINESS COMMODITIES OVERVIEW (Eggs, Garri, Rice, Beans, Crayfish, Oils) */}
        <CommodityCards items={commodityCards} />

        {/* 6. INVENTORY & STOCK AUDIT SNAPSHOT */}
        <InventoryOverview />

        {/* 7. RECENT SALES TRANSACTIONS TABLE */}
        <RecentSalesTable sales={recentSales} />

        {/* 8. BOTTOM THREE-COLUMN SNAPSHOT GRID */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Recent Activity Audit Feed */}
          <ActivityFeed activities={recentActivities} />

          {/* Expense Snapshot */}
          <ExpenseSnapshotWidget />

          {/* Staff Roster Snapshot */}
          <StaffSnapshotWidget />
        </div>
      </PageContainer>
    </DashboardShell>
  );
}
