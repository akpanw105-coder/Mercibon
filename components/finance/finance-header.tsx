'use client';

import React from 'react';
import Link from 'next/link';
import {
  Wallet,
  Receipt,
  BookOpen,
  Building2,
  TrendingUp,
  Plus,
  ArrowLeft,
  DollarSign,
} from 'lucide-react';

interface FinanceHeaderProps {
  title: string;
  description: string;
  backHref?: string;
  currentTab?: 'overview' | 'expenses' | 'new-expense' | 'expense-detail' | 'cashbook' | 'bank' | 'profit-loss';
}

export function FinanceHeader({
  title,
  description,
  backHref,
  currentTab = 'overview',
}: FinanceHeaderProps) {
  const tabs = [
    { key: 'overview', label: 'Financial Overview', href: '/finance', icon: Wallet },
    { key: 'expenses', label: 'Expenses Directory', href: '/finance/expenses', icon: Receipt },
    { key: 'cashbook', label: 'Shop Cashbook', href: '/finance/cashbook', icon: BookOpen },
    { key: 'bank', label: 'Bank Accounts', href: '/finance/bank', icon: Building2 },
    { key: 'profit-loss', label: 'Profit & Loss (P&L)', href: '/finance/profit-loss', icon: TrendingUp },
  ];

  return (
    <div className="space-y-4">
      {/* Top title bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          {backHref && (
            <Link
              href={backHref}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-emerald-700 transition-colors mb-2"
            >
              <ArrowLeft size={14} /> Back
            </Link>
          )}
          <h1 className="text-xl sm:text-2xl font-black tracking-tight text-slate-900 flex items-center gap-2">
            <DollarSign className="text-emerald-600" size={26} />
            {title}
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">{description}</p>
        </div>

        <div className="flex items-center gap-2">
          {currentTab !== 'new-expense' && (
            <Link
              href="/finance/expenses/new"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-emerald-600 text-white shadow-sm hover:bg-emerald-700 transition-colors"
            >
              <Plus size={15} /> Log New Expense
            </Link>
          )}
        </div>
      </div>

      {/* Navigation Sub-Tabs */}
      <div className="flex items-center gap-1 border-b border-slate-200 overflow-x-auto pb-px text-xs font-bold text-slate-600">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = currentTab === tab.key;
          return (
            <Link
              key={tab.key}
              href={tab.href}
              className={`flex items-center gap-2 px-3.5 py-2.5 rounded-t-xl border-b-2 transition-colors whitespace-nowrap ${
                isActive
                  ? 'border-emerald-600 text-emerald-700 bg-emerald-50/50'
                  : 'border-transparent text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              <Icon size={15} className={isActive ? 'text-emerald-600' : 'text-slate-400'} />
              <span>{tab.label}</span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
