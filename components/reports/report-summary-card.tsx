'use client';

import React from 'react';
import { LucideIcon, TrendingUp, TrendingDown, Minus } from 'lucide-react';

interface ReportSummaryCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: LucideIcon;
  colorScheme?: 'emerald' | 'amber' | 'blue' | 'purple' | 'rose' | 'slate';
  trend?: {
    value: string;
    isPositive?: boolean;
    isNeutral?: boolean;
    label?: string;
  };
  onClick?: () => void;
}

export function ReportSummaryCard({
  title,
  value,
  subtitle,
  icon: Icon,
  colorScheme = 'emerald',
  trend,
  onClick,
}: ReportSummaryCardProps) {
  const schemeStyles = {
    emerald: {
      bg: 'bg-emerald-50/50',
      border: 'border-emerald-200/80 hover:border-emerald-400',
      iconBg: 'bg-emerald-600 text-white',
      valueColor: 'text-slate-900',
    },
    amber: {
      bg: 'bg-amber-50/50',
      border: 'border-amber-200/80 hover:border-amber-400',
      iconBg: 'bg-amber-500 text-white',
      valueColor: 'text-slate-900',
    },
    blue: {
      bg: 'bg-blue-50/50',
      border: 'border-blue-200/80 hover:border-blue-400',
      iconBg: 'bg-blue-600 text-white',
      valueColor: 'text-slate-900',
    },
    purple: {
      bg: 'bg-purple-50/50',
      border: 'border-purple-200/80 hover:border-purple-400',
      iconBg: 'bg-purple-600 text-white',
      valueColor: 'text-slate-900',
    },
    rose: {
      bg: 'bg-rose-50/50',
      border: 'border-rose-200/80 hover:border-rose-400',
      iconBg: 'bg-rose-600 text-white',
      valueColor: 'text-slate-900',
    },
    slate: {
      bg: 'bg-slate-50',
      border: 'border-slate-200 hover:border-slate-300',
      iconBg: 'bg-slate-800 text-white',
      valueColor: 'text-slate-900',
    },
  }[colorScheme];

  return (
    <div
      onClick={onClick}
      className={`p-4 rounded-2xl bg-white border ${schemeStyles.border} shadow-xs transition-all ${
        onClick ? 'cursor-pointer hover:shadow-md' : ''
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-1">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
            {title}
          </span>
          <div className={`text-xl sm:text-2xl font-black ${schemeStyles.valueColor} tracking-tight`}>
            {value}
          </div>
        </div>

        <div className={`p-2.5 rounded-xl ${schemeStyles.iconBg} shadow-xs shrink-0`}>
          <Icon size={20} />
        </div>
      </div>

      {(subtitle || trend) && (
        <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between gap-2 text-xs">
          {trend ? (
            <div className="flex items-center gap-1 font-bold">
              {trend.isNeutral ? (
                <span className="inline-flex items-center text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded-md text-[11px]">
                  <Minus size={12} className="mr-0.5" />
                  {trend.value}
                </span>
              ) : trend.isPositive ? (
                <span className="inline-flex items-center text-emerald-700 bg-emerald-100 px-1.5 py-0.5 rounded-md text-[11px]">
                  <TrendingUp size={12} className="mr-0.5" />
                  {trend.value}
                </span>
              ) : (
                <span className="inline-flex items-center text-rose-700 bg-rose-100 px-1.5 py-0.5 rounded-md text-[11px]">
                  <TrendingDown size={12} className="mr-0.5" />
                  {trend.value}
                </span>
              )}
              {trend.label && <span className="text-slate-400 font-normal">{trend.label}</span>}
            </div>
          ) : (
            <div />
          )}

          {subtitle && <span className="text-slate-500 font-medium text-[11px] truncate">{subtitle}</span>}
        </div>
      )}
    </div>
  );
}
