'use client';

import React from 'react';

interface MetricCardProps {
  label: string;
  value: string;
  changeText?: string;
  badge?: string;
  color?: 'emerald' | 'amber' | 'blue' | 'purple' | 'rose' | 'slate';
}

export function MetricCard({
  label,
  value,
  changeText,
  badge,
  color = 'emerald',
}: MetricCardProps) {
  const badgeColors = {
    emerald: 'bg-emerald-100 text-emerald-800',
    amber: 'bg-amber-100 text-amber-800',
    blue: 'bg-blue-100 text-blue-800',
    purple: 'bg-purple-100 text-purple-800',
    rose: 'bg-rose-100 text-rose-800',
    slate: 'bg-slate-100 text-slate-800',
  }[color];

  return (
    <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1">
      <div className="flex items-center justify-between gap-1">
        <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wide">
          {label}
        </span>
        {badge && (
          <span className={`text-[10px] font-extrabold px-1.5 py-0.5 rounded-md ${badgeColors}`}>
            {badge}
          </span>
        )}
      </div>

      <div className="text-lg font-black text-slate-900 tracking-tight">{value}</div>

      {changeText && <p className="text-[11px] text-slate-500 font-medium">{changeText}</p>}
    </div>
  );
}
