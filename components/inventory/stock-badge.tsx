import React from 'react';
import { CheckCircle2, AlertTriangle, AlertCircle, XCircle, Clock } from 'lucide-react';
import type { ProductStockStatusView } from './product-view';

interface StockBadgeProps {
  status: ProductStockStatusView;
  className?: string;
}

export function StockBadge({ status, className = '' }: StockBadgeProps) {
  switch (status) {
    case 'In Stock':
      return (
        <span
          className={`inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-300 ${className}`}
        >
          <CheckCircle2 className="w-3 h-3 text-emerald-600" />
          In Stock
        </span>
      );
    case 'Low Stock':
      return (
        <span
          className={`inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 border border-amber-300 ${className}`}
        >
          <AlertTriangle className="w-3 h-3 text-amber-600" />
          Low Stock
        </span>
      );
    case 'Critical':
      return (
        <span
          className={`inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-rose-100 text-rose-800 border border-rose-300 animate-pulse ${className}`}
        >
          <AlertCircle className="w-3 h-3 text-rose-600" />
          Critical Stock
        </span>
      );
    case 'Out of Stock':
      return (
        <span
          className={`inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-slate-200 text-slate-800 border border-slate-300 ${className}`}
        >
          <XCircle className="w-3 h-3 text-slate-600" />
          Out of Stock
        </span>
      );
    case 'Reorder Soon':
      return (
        <span
          className={`inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-blue-100 text-blue-800 border border-blue-300 ${className}`}
        >
          <Clock className="w-3 h-3 text-blue-600" />
          Reorder Soon
        </span>
      );
    default:
      return null;
  }
}
