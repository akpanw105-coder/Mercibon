'use client';

import React from 'react';

interface AnalyticsCardProps {
  title: string;
  subtitle?: string;
  badge?: string;
  badgeColor?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}

export function AnalyticsCard({
  title,
  subtitle,
  badge,
  badgeColor = 'bg-emerald-100 text-emerald-800',
  action,
  children,
  className = '',
}: AnalyticsCardProps) {
  return (
    <div className={`p-4 sm:p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-4 ${className}`}>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
        <div className="space-y-0.5">
          <div className="flex items-center gap-2">
            <h3 className="text-sm sm:text-base font-extrabold text-slate-900 tracking-tight">{title}</h3>
            {badge && (
              <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${badgeColor}`}>
                {badge}
              </span>
            )}
          </div>
          {subtitle && <p className="text-xs text-slate-500 font-medium">{subtitle}</p>}
        </div>

        {action && <div className="shrink-0">{action}</div>}
      </div>

      <div>{children}</div>
    </div>
  );
}
