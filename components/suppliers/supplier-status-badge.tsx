import React from 'react';
import type { SupplierStatusView } from '@/lib/suppliers-view';
import { CheckCircle2, Clock, AlertTriangle, XCircle } from 'lucide-react';

interface SupplierStatusBadgeProps {
  status: SupplierStatusView;
  className?: string;
}

export function SupplierStatusBadge({ status, className = '' }: SupplierStatusBadgeProps) {
  switch (status) {
    case 'Active':
      return (
        <span
          className={`inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-300 ${className}`}
        >
          <CheckCircle2 className="w-3 h-3 text-emerald-600" />
          Active Supplier
        </span>
      );
    case 'Pending Delivery':
      return (
        <span
          className={`inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-blue-100 text-blue-800 border border-blue-300 ${className}`}
        >
          <Clock className="w-3 h-3 text-blue-600 animate-pulse" />
          Pending Delivery
        </span>
      );
    case 'Under Audit':
      return (
        <span
          className={`inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 border border-amber-300 ${className}`}
        >
          <AlertTriangle className="w-3 h-3 text-amber-600" />
          Under Audit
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
