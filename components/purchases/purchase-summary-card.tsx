'use client';

import React from 'react';
import { LucideIcon, ShoppingBag, Clock, PackageCheck, CreditCard, TrendingUp, Truck } from 'lucide-react';

interface PurchaseSummaryCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon?: LucideIcon;
  variant?: 'slate' | 'emerald' | 'amber' | 'blue' | 'rose';
  trend?: {
    value: string;
    isPositive: boolean;
  };
}

export function PurchaseSummaryCard({
  title,
  value,
  subtitle,
  icon: Icon = ShoppingBag,
  variant = 'slate',
  trend,
}: PurchaseSummaryCardProps) {
  const variantStyles = {
    slate: {
      bg: 'bg-white',
      border: 'border-slate-200/80',
      iconBg: 'bg-slate-100 text-slate-800',
      accent: 'text-slate-900',
    },
    emerald: {
      bg: 'bg-white',
      border: 'border-emerald-200/80',
      iconBg: 'bg-emerald-50 text-emerald-600',
      accent: 'text-emerald-700',
    },
    amber: {
      bg: 'bg-white',
      border: 'border-amber-200/80',
      iconBg: 'bg-amber-50 text-amber-600',
      accent: 'text-amber-700',
    },
    blue: {
      bg: 'bg-white',
      border: 'border-blue-200/80',
      iconBg: 'bg-blue-50 text-blue-600',
      accent: 'text-blue-700',
    },
    rose: {
      bg: 'bg-white',
      border: 'border-rose-200/80',
      iconBg: 'bg-rose-50 text-rose-600',
      accent: 'text-rose-700',
    },
  }[variant];

  return (
    <div className={`p-4 sm:p-5 rounded-2xl ${variantStyles.bg} border ${variantStyles.border} shadow-sm hover:shadow-md transition-shadow`}>
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">{title}</span>
        <div className={`p-2.5 rounded-xl ${variantStyles.iconBg}`}>
          <Icon size={18} />
        </div>
      </div>
      <div className="flex items-baseline justify-between gap-2">
        <h2 className={`text-xl sm:text-2xl font-extrabold ${variantStyles.accent}`}>{value}</h2>
        {trend && (
          <span
            className={`inline-flex items-center gap-0.5 text-xs font-bold ${
              trend.isPositive ? 'text-emerald-600' : 'text-rose-600'
            }`}
          >
            <TrendingUp size={12} className={trend.isPositive ? '' : 'rotate-180'} />
            {trend.value}
          </span>
        )}
      </div>
      {subtitle && <p className="mt-1 text-xs text-slate-500">{subtitle}</p>}
    </div>
  );
}
