'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ExportMenu } from './export-menu';
import {
  BarChart3,
  TrendingUp,
  Boxes,
  Users,
  Truck,
  ShoppingBag,
  Receipt,
  DollarSign,
  ArrowLeft,
  Calendar,
  Sparkles,
} from 'lucide-react';

interface ReportHeaderProps {
  title: string;
  description: string;
  currentTab?:
    | 'overview'
    | 'sales'
    | 'inventory'
    | 'customers'
    | 'suppliers'
    | 'purchases'
    | 'finance'
    | 'profitability';
  backHref?: string;
  reportNameForExport?: string;
}

const TABS = [
  { id: 'overview', label: 'Dashboard', href: '/reports', icon: BarChart3 },
  { id: 'sales', label: 'Sales Report', href: '/reports/sales', icon: TrendingUp },
  { id: 'inventory', label: 'Inventory Report', href: '/reports/inventory', icon: Boxes },
  { id: 'customers', label: 'Customer Report', href: '/reports/customers', icon: Users },
  { id: 'suppliers', label: 'Supplier Report', href: '/reports/suppliers', icon: Truck },
  { id: 'purchases', label: 'Purchase Report', href: '/reports/purchases', icon: ShoppingBag },
  { id: 'finance', label: 'Finance Report', href: '/reports/finance', icon: Receipt },
  { id: 'profitability', label: 'Profitability', href: '/reports/profitability', icon: DollarSign },
];

export function ReportHeader({
  title,
  description,
  currentTab = 'overview',
  backHref,
  reportNameForExport,
}: ReportHeaderProps) {
  const pathname = usePathname();

  return (
    <div className="space-y-4 border-b border-slate-200/80 pb-4">
      {/* Top row with title & action */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          {backHref && (
            <Link
              href={backHref}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-slate-900 transition-colors mb-1"
            >
              <ArrowLeft size={14} /> Back to Reports Dashboard
            </Link>
          )}

          <div className="flex items-center gap-2.5">
            <div className="p-2.5 rounded-2xl bg-slate-900 text-emerald-400 font-bold shadow-sm">
              <BarChart3 size={22} />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
                {title}
              </h1>
              <p className="text-xs text-slate-500 font-medium">{description}</p>
            </div>
          </div>
        </div>

        {/* Right Action: Export Menu & Date Notice */}
        <div className="flex items-center gap-3 shrink-0">
          <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 text-slate-600 text-xs font-semibold border border-slate-200">
            <Calendar size={14} className="text-emerald-600" />
            <span>Reporting Period: MTD August 2026</span>
          </div>

          <ExportMenu reportTitle={reportNameForExport || title} />
        </div>
      </div>

      {/* Navigation Tabs Bar */}
      <div className="overflow-x-auto no-scrollbar pt-2">
        <nav className="flex items-center gap-1.5 min-w-max border-b border-slate-200/60 pb-1">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive =
              currentTab === tab.id ||
              pathname === tab.href ||
              (tab.id !== 'overview' && pathname.startsWith(tab.href));

            return (
              <Link
                key={tab.id}
                href={tab.href}
                className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
                  isActive
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <Icon size={14} />
                <span>{tab.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
