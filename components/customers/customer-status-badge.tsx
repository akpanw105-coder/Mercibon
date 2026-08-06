import React from 'react';
import type { CustomerStatus } from '@/lib/repositories';
import { CheckCircle2, ShieldAlert, AlertTriangle, XCircle } from 'lucide-react';

interface CustomerStatusBadgeProps {
  status: CustomerStatus;
  className?: string;
}

export function CustomerStatusBadge({ status, className = '' }: CustomerStatusBadgeProps) {
  switch (status) {
    case 'Active':
      return (
        <span
          className={`inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-300 ${className}`}
        >
          <CheckCircle2 className="w-3 h-3 text-emerald-600" />
          Active Account
        </span>
      );
    case 'Credit Flagged':
      return (
        <span
          className={`inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 border border-amber-300 ${className}`}
        >
          <AlertTriangle className="w-3 h-3 text-amber-600" />
          Credit Flagged
        </span>
      );
    case 'Overdue Debt':
      return (
        <span
          className={`inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-rose-100 text-rose-800 border border-rose-300 ${className}`}
        >
          <ShieldAlert className="w-3 h-3 text-rose-600" />
          Overdue Debt
        </span>
      );
    case 'Inactive':
      return (
        <span
          className={`inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-300 ${className}`}
        >
          <XCircle className="w-3 h-3 text-slate-500" />
          Inactive
        </span>
      );
    default:
      return null;
  }
}
