'use client';

import React from 'react';
import { ReportHeader } from '@/components/reports/report-header';
import { ReportSummaryCard } from '@/components/reports/report-summary-card';
import { ChartCard } from '@/components/reports/chart-card';
import { NigerianCommodityAnalyticsSection } from '@/components/reports/nigerian-commodity-analytics';
import { BusinessInsightsCard } from '@/components/reports/business-insights-card';
import { TopProductsCard } from '@/components/reports/top-products-card';
import { TopCustomersCard } from '@/components/reports/top-customers-card';
import { mockDashboardMetrics, mockFinanceReports } from '@/lib/mock-reports-data';
import Link from 'next/link';
import {
  TrendingUp,
  Boxes,
  Users,
  Truck,
  ShoppingBag,
  Receipt,
  DollarSign,
  ArrowRight,
  Sparkles,
  BarChart3,
  Calendar,
} from 'lucide-react';

export default function ReportsDashboardPage() {
  const chartMonthlyData = mockFinanceReports.map((item) => ({
    label: item.month.split(' ')[0],
    value: item.salesRevenue,
    formattedValue: `₦${(item.salesRevenue / 1000000).toFixed(1)}M`,
    secondaryValue: item.operatingExpenses,
  }));

  const paymentShareData = [
    { label: 'Bank Transfer', value: 58, formattedValue: '58% (₦28.3M)', color: 'bg-blue-600' },
    { label: 'POS Card', value: 24, formattedValue: '24% (₦11.7M)', color: 'bg-purple-600' },
    { label: 'Cash', value: 12, formattedValue: '12% (₦5.8M)', color: 'bg-emerald-600' },
    { label: 'Store Credit', value: 6, formattedValue: '6% (₦2.9M)', color: 'bg-amber-600' },
  ];

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <ReportHeader
        title="Reports & Business Analytics"
        description="Comprehensive store intelligence, sales trends, inventory valuation, and profitability analytics for Mercibon Ventures."
        currentTab="overview"
        reportNameForExport="Executive Business Analytics Overview"
      />

      {/* Top Level Summary Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <ReportSummaryCard
          title="Today's Total Sales"
          value={`₦${mockDashboardMetrics.todaysSales.toLocaleString()}`}
          subtitle="Aug 2, 2026 • Real-time Terminal Data"
          icon={TrendingUp}
          colorScheme="emerald"
          trend={{ value: '+14.2%', isPositive: true, label: 'vs yesterday' }}
        />

        <ReportSummaryCard
          title="Monthly Revenue (MTD)"
          value={`₦${mockDashboardMetrics.monthlySales.toLocaleString()}`}
          subtitle="August 2026 Operating Period"
          icon={BarChart3}
          colorScheme="blue"
          trend={{ value: '+8.5%', isPositive: true, label: 'vs last month' }}
        />

        <ReportSummaryCard
          title="Gross Profit Margin"
          value={`₦${mockDashboardMetrics.grossProfit.toLocaleString()}`}
          subtitle="30.0% Overall Gross Margin"
          icon={DollarSign}
          colorScheme="purple"
          trend={{ value: '30.0%', isPositive: true, label: 'Gross Margin' }}
        />

        <ReportSummaryCard
          title="Physical Inventory Value"
          value={`₦${mockDashboardMetrics.inventoryValue.toLocaleString()}`}
          subtitle="Current Stock Valuation at Cost"
          icon={Boxes}
          colorScheme="amber"
          trend={{ value: '5 Low Stock', isNeutral: true, label: 'items reorder' }}
        />
      </div>

      {/* Nigerian Commodity Trade Analytics Section */}
      <NigerianCommodityAnalyticsSection />

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2">
          <ChartCard
            title="Monthly Sales Revenue Growth Trend"
            subtitle="7-Month Historical Revenue Stream in Millions (NGN ₦)"
            data={chartMonthlyData}
            chartType="line"
          />
        </div>

        <div>
          <ChartCard
            title="Payment Method Breakdown"
            subtitle="Customer Payment Channel Distribution"
            data={paymentShareData}
            chartType="pie"
          />
        </div>
      </div>

      {/* Sub-Reports Quick Access Hub */}
      <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div>
            <h3 className="text-sm font-extrabold text-slate-900">Detailed Report Ledger Hub</h3>
            <p className="text-xs text-slate-500 font-medium">Select a category below to access full drill-down analytics</p>
          </div>
          <span className="text-xs font-bold text-slate-400">7 Analytical Modules</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          <Link
            href="/reports/sales"
            className="p-4 rounded-xl border border-slate-200/80 hover:border-emerald-500 hover:bg-slate-50 transition-all group flex items-center justify-between"
          >
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-100 group-hover:bg-emerald-600 group-hover:text-white transition-colors">
                <TrendingUp size={18} />
              </div>
              <div>
                <h4 className="text-xs font-bold text-slate-900">Sales Report</h4>
                <p className="text-[10px] text-slate-400">Invoices, terminal sales, payment types</p>
              </div>
            </div>
            <ArrowRight size={16} className="text-slate-300 group-hover:text-emerald-600 group-hover:translate-x-0.5 transition-all" />
          </Link>

          <Link
            href="/reports/inventory"
            className="p-4 rounded-xl border border-slate-200/80 hover:border-emerald-500 hover:bg-slate-50 transition-all group flex items-center justify-between"
          >
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-amber-50 text-amber-700 border border-amber-100 group-hover:bg-amber-600 group-hover:text-white transition-colors">
                <Boxes size={18} />
              </div>
              <div>
                <h4 className="text-xs font-bold text-slate-900">Inventory Report</h4>
                <p className="text-[10px] text-slate-400">Valuation, low stock, turnover rates</p>
              </div>
            </div>
            <ArrowRight size={16} className="text-slate-300 group-hover:text-emerald-600 group-hover:translate-x-0.5 transition-all" />
          </Link>

          <Link
            href="/reports/customers"
            className="p-4 rounded-xl border border-slate-200/80 hover:border-emerald-500 hover:bg-slate-50 transition-all group flex items-center justify-between"
          >
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-purple-50 text-purple-700 border border-purple-100 group-hover:bg-purple-600 group-hover:text-white transition-colors">
                <Users size={18} />
              </div>
              <div>
                <h4 className="text-xs font-bold text-slate-900">Customer Report</h4>
                <p className="text-[10px] text-slate-400">Top spenders, debtors credit log</p>
              </div>
            </div>
            <ArrowRight size={16} className="text-slate-300 group-hover:text-emerald-600 group-hover:translate-x-0.5 transition-all" />
          </Link>

          <Link
            href="/reports/suppliers"
            className="p-4 rounded-xl border border-slate-200/80 hover:border-emerald-500 hover:bg-slate-50 transition-all group flex items-center justify-between"
          >
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-blue-50 text-blue-700 border border-blue-100 group-hover:bg-blue-600 group-hover:text-white transition-colors">
                <Truck size={18} />
              </div>
              <div>
                <h4 className="text-xs font-bold text-slate-900">Supplier Report</h4>
                <p className="text-[10px] text-slate-400">Purchase volume, supplier payables</p>
              </div>
            </div>
            <ArrowRight size={16} className="text-slate-300 group-hover:text-emerald-600 group-hover:translate-x-0.5 transition-all" />
          </Link>

          <Link
            href="/reports/purchases"
            className="p-4 rounded-xl border border-slate-200/80 hover:border-emerald-500 hover:bg-slate-50 transition-all group flex items-center justify-between"
          >
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-slate-100 text-slate-700 border border-slate-200 group-hover:bg-slate-800 group-hover:text-white transition-colors">
                <ShoppingBag size={18} />
              </div>
              <div>
                <h4 className="text-xs font-bold text-slate-900">Purchase Report</h4>
                <p className="text-[10px] text-slate-400">POs, GRN intakes, procurement costs</p>
              </div>
            </div>
            <ArrowRight size={16} className="text-slate-300 group-hover:text-emerald-600 group-hover:translate-x-0.5 transition-all" />
          </Link>

          <Link
            href="/reports/profitability"
            className="p-4 rounded-xl border border-slate-200/80 hover:border-emerald-500 hover:bg-slate-50 transition-all group flex items-center justify-between"
          >
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-100 group-hover:bg-emerald-600 group-hover:text-white transition-colors">
                <DollarSign size={18} />
              </div>
              <div>
                <h4 className="text-xs font-bold text-slate-900">Profitability Report</h4>
                <p className="text-[10px] text-slate-400">Gross profit, net margins per product</p>
              </div>
            </div>
            <ArrowRight size={16} className="text-slate-300 group-hover:text-emerald-600 group-hover:translate-x-0.5 transition-all" />
          </Link>
        </div>
      </div>

      {/* Leaderboards Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <TopProductsCard />
        <TopCustomersCard />
      </div>

      {/* Business Intelligence Insights */}
      <BusinessInsightsCard />
    </div>
  );
}
