import React from 'react';
import { CheckCircle2, Clock, AlertTriangle, Ban } from 'lucide-react';
import type { SaleStatusView } from '@/lib/sales-view';
import { toSaleStatusLabel } from '@/lib/sales-view';

interface SaleStatusBadgeProps {
  status: SaleStatusView;
  className?: string;
}

export function SaleStatusBadge({ status, className = '' }: SaleStatusBadgeProps) {
  const label = toSaleStatusLabel(status);

  switch (status) {
    case 'COMPLETED':
      return (
        <span className={`inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-300 ${className}`}>
          <CheckCircle2 className="w-3 h-3 text-emerald-600" />
          {label}
        </span>
      );
    case 'PARTIAL_CREDIT':
      return (
        <span className={`inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-blue-100 text-blue-800 border border-blue-300 ${className}`}>
          <AlertTriangle className="w-3 h-3 text-blue-600" />
          {label}
        </span>
      );
    case 'FULL_CREDIT':
      return (
        <span className={`inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 border border-amber-300 ${className}`}>
          <Clock className="w-3 h-3 text-amber-600" />
          {label}
        </span>
      );
    case 'CANCELLED':
      return (
        <span className={`inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-rose-100 text-rose-800 border border-rose-300 ${className}`}>
          <Ban className="w-3 h-3 text-rose-600" />
          {label}
        </span>
      );
    default:
      return null;
  }
}
