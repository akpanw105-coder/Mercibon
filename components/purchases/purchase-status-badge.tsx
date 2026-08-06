'use client';

import React from 'react';
import type { PurchaseStatusView } from '@/lib/purchases-view';
import { Clock, CheckCircle2, XCircle, AlertTriangle } from 'lucide-react';

interface PurchaseStatusBadgeProps {
  status: PurchaseStatusView;
  size?: 'sm' | 'md' | 'lg';
}

export function PurchaseStatusBadge({ status, size = 'md' }: PurchaseStatusBadgeProps) {
  const sizeClasses = {
    sm: 'px-2 py-0.5 text-xs font-medium gap-1',
    md: 'px-2.5 py-1 text-xs font-semibold gap-1.5',
    lg: 'px-3 py-1.5 text-sm font-semibold gap-2',
  }[size];

  const iconSize = size === 'sm' ? 12 : size === 'md' ? 14 : 16;

  switch (status) {
    case 'RECEIVED':
      return (
        <span className={`inline-flex items-center rounded-full bg-emerald-100/80 text-emerald-800 border border-emerald-300/70 ${sizeClasses}`}>
          <CheckCircle2 size={iconSize} className="text-emerald-700" />
          Received
        </span>
      );
    case 'CANCELLED':
      return (
        <span className={`inline-flex items-center rounded-full bg-rose-100/80 text-rose-800 border border-rose-300/70 ${sizeClasses}`}>
          <XCircle size={iconSize} className="text-rose-700" />
          Cancelled
        </span>
      );
    case 'PENDING':
      return (
        <span className={`inline-flex items-center rounded-full bg-amber-100/80 text-amber-800 border border-amber-300/70 ${sizeClasses}`}>
          <Clock size={iconSize} className="text-amber-700" />
          Pending
        </span>
      );
    default:
      return (
        <span className={`inline-flex items-center rounded-full bg-slate-100 text-slate-700 border border-slate-200 ${sizeClasses}`}>
          <AlertTriangle size={iconSize} />
          {status}
        </span>
      );
  }
}
