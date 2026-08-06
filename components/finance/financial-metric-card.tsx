'use client';

import React from 'react';
import { LucideIcon } from 'lucide-react';

interface FinancialMetricCardProps {
  label: string;
  amount: number;
  badge?: string;
  icon: LucideIcon;
  subtext?: string;
  colorScheme?: 'emerald' | 'amber' | 'rose' | 'blue' | 'slate';
}

export function FinancialMetricCard({
  label,
  amount,
  badge,
  icon: Icon,
  subtext,
  colorScheme = 'slate',
}: FinancialMetricCardProps) {
  const getColors = () => {
    switch (colorScheme) {
      case 'emerald':
        return 'border-emerald-200 bg-emerald-50/40 text-emerald-900';
      case 'amber':
        return 'border-amber-200 bg-amber-50/40 text-amber-900';
      case 'rose':
        return 'border-rose-200 bg-rose-50/40 text-rose-900';
      case 'blue':
        return 'border-blue-200 bg-blue-50/40 text-blue-900';
      default:
        return 'border-slate-200 bg-slate-50/50 text-slate-900';
    }
  };

  return (
    <div className={`p-3.5 rounded-xl border ${getColors()} space-y-2`}>
      <div className="flex items-center justify-between">
        <span className="text-xs font-bold text-slate-600 flex items-center gap-1.5">
          <Icon size={14} className="text-slate-400" /> {label}
        </span>
        {badge && (
          <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-white border border-slate-200 text-slate-700 shadow-2xs">
            {badge}
          </span>
        )}
      </div>

      <div className="text-lg font-black tracking-tight text-slate-900">
        ₦{amount.toLocaleString()}
      </div>

      {subtext && <p className="text-[10px] text-slate-500 font-medium">{subtext}</p>}
    </div>
  );
}
