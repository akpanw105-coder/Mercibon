'use client';

import React from 'react';
import { LucideIcon } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';

interface OfflineSummaryCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: LucideIcon;
  colorScheme?: 'emerald' | 'amber' | 'blue' | 'purple' | 'rose' | 'slate';
  badgeText?: string;
  progressPercent?: number;
}

export function OfflineSummaryCard({
  title,
  value,
  subtitle,
  icon: Icon,
  colorScheme = 'slate',
  badgeText,
  progressPercent,
}: OfflineSummaryCardProps) {
  const schemeStyles = {
    emerald: {
      bg: 'bg-emerald-50/70 dark:bg-emerald-950/20',
      iconBg: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-300',
      border: 'border-emerald-200/80 dark:border-emerald-800/40',
      badge: 'bg-emerald-100 text-emerald-800',
      progress: 'bg-emerald-600',
    },
    amber: {
      bg: 'bg-amber-50/70 dark:bg-amber-950/20',
      iconBg: 'bg-amber-100 text-amber-700 dark:bg-amber-900/50 dark:text-amber-300',
      border: 'border-amber-200/80 dark:border-amber-800/40',
      badge: 'bg-amber-100 text-amber-800',
      progress: 'bg-amber-600',
    },
    blue: {
      bg: 'bg-blue-50/70 dark:bg-blue-950/20',
      iconBg: 'bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-300',
      border: 'border-blue-200/80 dark:border-blue-800/40',
      badge: 'bg-blue-100 text-blue-800',
      progress: 'bg-blue-600',
    },
    purple: {
      bg: 'bg-purple-50/70 dark:bg-purple-950/20',
      iconBg: 'bg-purple-100 text-purple-700 dark:bg-purple-900/50 dark:text-purple-300',
      border: 'border-purple-200/80 dark:border-purple-800/40',
      badge: 'bg-purple-100 text-purple-800',
      progress: 'bg-purple-600',
    },
    rose: {
      bg: 'bg-rose-50/70 dark:bg-rose-950/20',
      iconBg: 'bg-rose-100 text-rose-700 dark:bg-rose-900/50 dark:text-rose-300',
      border: 'border-rose-200/80 dark:border-rose-800/40',
      badge: 'bg-rose-100 text-rose-800',
      progress: 'bg-rose-600',
    },
    slate: {
      bg: 'bg-slate-50/70 dark:bg-slate-900/40',
      iconBg: 'bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
      border: 'border-slate-200/80 dark:border-slate-800/40',
      badge: 'bg-slate-200 text-slate-800',
      progress: 'bg-slate-700',
    },
  };

  const style = schemeStyles[colorScheme];

  return (
    <Card className={`border ${style.border} ${style.bg} transition-all hover:shadow-md`}>
      <CardContent className="p-4 sm:p-5">
        <div className="flex items-center justify-between gap-3">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-500">{title}</p>
          <div className={`p-2 rounded-xl ${style.iconBg} shrink-0`}>
            <Icon className="w-5 h-5" />
          </div>
        </div>

        <div className="mt-2 flex items-baseline justify-between gap-2">
          <h4 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
            {value}
          </h4>
          {badgeText && (
            <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full ${style.badge}`}>
              {badgeText}
            </span>
          )}
        </div>

        {subtitle && <p className="text-xs text-slate-500 mt-1 font-medium">{subtitle}</p>}

        {typeof progressPercent === 'number' && (
          <div className="mt-3 space-y-1">
            <div className="w-full h-1.5 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
              <div
                className={`h-full ${style.progress} transition-all duration-300`}
                style={{ width: `${Math.min(100, Math.max(0, progressPercent))}%` }}
              />
            </div>
            <div className="flex justify-between text-[10px] text-slate-400 font-mono">
              <span>Used: {progressPercent}%</span>
              <span>100% Max</span>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
