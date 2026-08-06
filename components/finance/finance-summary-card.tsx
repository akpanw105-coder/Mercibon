'use client';

import React from 'react';
import { LucideIcon } from 'lucide-react';

interface FinanceSummaryCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: LucideIcon;
  variant?: 'emerald' | 'amber' | 'slate' | 'rose' | 'blue' | 'indigo' | 'purple';
  trend?: {
    value: string;
    isPositive: boolean;
  };
}

export function FinanceSummaryCard({
  title,
  value,
  subtitle,
  icon: Icon,
  variant = 'emerald',
  trend,
}: FinanceSummaryCardProps) {
  const getVariantStyles = (v: string) => {
    switch (v) {
      case 'emerald':
        return {
          iconBg: 'bg-emerald-50 text-emerald-600 border-emerald-100',
          valueColor: 'text-emerald-700',
        };
      case 'amber':
        return {
          iconBg: 'bg-amber-50 text-amber-600 border-amber-100',
          valueColor: 'text-amber-700',
        };
      case 'rose':
        return {
          iconBg: 'bg-rose-50 text-rose-600 border-rose-100',
          valueColor: 'text-rose-700',
        };
      case 'blue':
        return {
          iconBg: 'bg-blue-50 text-blue-600 border-blue-100',
          valueColor: 'text-blue-700',
        };
      case 'indigo':
        return {
          iconBg: 'bg-indigo-50 text-indigo-600 border-indigo-100',
          valueColor: 'text-indigo-700',
        };
      case 'purple':
        return {
          iconBg: 'bg-purple-50 text-purple-600 border-purple-100',
          valueColor: 'text-purple-700',
        };
      case 'slate':
      default:
        return {
          iconBg: 'bg-slate-100 text-slate-700 border-slate-200',
          valueColor: 'text-slate-900',
        };
    }
  };

  const style = getVariantStyles(variant);

  return (
    <div className="p-4 sm:p-5 rounded-2xl bg-white border border-slate-200/80 shadow-sm flex flex-col justify-between space-y-3 hover:shadow-md transition-shadow">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-bold uppercase tracking-wider text-slate-500">{title}</span>
        <div className={`p-2 rounded-xl border ${style.iconBg}`}>
          <Icon size={18} />
        </div>
      </div>

      <div className="space-y-1">
        <div className={`text-xl sm:text-2xl font-black tracking-tight ${style.valueColor}`}>
          {value}
        </div>
        {subtitle && <p className="text-[11px] text-slate-500 font-medium">{subtitle}</p>}
      </div>

      {trend && (
        <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px]">
          <span className="text-slate-400 font-medium">Vs Last Period</span>
          <span
            className={`font-extrabold ${
              trend.isPositive ? 'text-emerald-600' : 'text-rose-600'
            }`}
          >
            {trend.isPositive ? '▲' : '▼'} {trend.value}
          </span>
        </div>
      )}
    </div>
  );
}
