import React from 'react';
import type { PaymentMethodView } from '@/lib/sales-view';
import { toPaymentMethodLabel } from '@/lib/sales-view';

interface PaymentStatusBadgeProps {
  method: PaymentMethodView;
  className?: string;
}

export function PaymentStatusBadge({ method, className = '' }: PaymentStatusBadgeProps) {
  const label = toPaymentMethodLabel(method);

  switch (method) {
    case 'CASH':
      return (
        <span className={`inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-300 ${className}`}>
          💵 {label}
        </span>
      );
    case 'BANK_TRANSFER':
      return (
        <span className={`inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-blue-100 text-blue-800 border border-blue-300 ${className}`}>
          🏛️ {label}
        </span>
      );
    case 'CREDIT':
      return (
        <span className={`inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 border border-amber-300 ${className}`}>
          📝 {label}
        </span>
      );
    case 'SPLIT':
      return (
        <span className={`inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-purple-100 text-purple-800 border border-purple-300 ${className}`}>
          🔀 {label}
        </span>
      );
    default:
      return null;
  }
}
