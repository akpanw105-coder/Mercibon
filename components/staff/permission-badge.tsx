'use client';

import React from 'react';
import { PermissionAction } from '@/lib/mock-staff-data';
import { Check, X } from 'lucide-react';

interface PermissionBadgeProps {
  action: PermissionAction;
  allowed: boolean;
  showIconOnly?: boolean;
}

export function PermissionBadge({ action, allowed, showIconOnly = false }: PermissionBadgeProps) {
  if (showIconOnly) {
    return allowed ? (
      <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400">
        <Check className="w-3.5 h-3.5 stroke-[3]" />
      </span>
    ) : (
      <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-slate-100 text-slate-300 dark:bg-slate-800 dark:text-slate-600">
        <X className="w-3.5 h-3.5 stroke-[2]" />
      </span>
    );
  }

  return (
    <span
      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-bold ${
        allowed
          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800'
          : 'bg-slate-50 text-slate-400 border border-slate-200 dark:bg-slate-900 dark:text-slate-600 dark:border-slate-800'
      }`}
    >
      {allowed ? <Check className="w-3 h-3 text-emerald-600" /> : <X className="w-3 h-3 text-slate-400" />}
      <span>{action}</span>
    </span>
  );
}
