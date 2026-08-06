'use client';

import React from 'react';
import type { DeliveryStatusView } from '@/lib/purchases-view';
import { Clock, CheckCircle2, Truck, AlertCircle, XCircle, FileEdit } from 'lucide-react';

interface DeliveryStatusBadgeProps {
  status: DeliveryStatusView;
  size?: 'sm' | 'md' | 'lg';
}

export function DeliveryStatusBadge({ status, size = 'md' }: DeliveryStatusBadgeProps) {
  const sizeClasses = {
    sm: 'px-2 py-0.5 text-xs font-medium gap-1',
    md: 'px-2.5 py-1 text-xs font-semibold gap-1.5',
    lg: 'px-3 py-1.5 text-sm font-semibold gap-2',
  }[size];

  const iconSize = size === 'sm' ? 12 : size === 'md' ? 14 : 16;

  switch (status) {
    case 'Fully Received':
      return (
        <span className={`inline-flex items-center rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200/80 ${sizeClasses}`}>
          <CheckCircle2 size={iconSize} className="text-emerald-600" />
          Fully Received
        </span>
      );
    case 'Partially Received':
      return (
        <span className={`inline-flex items-center rounded-full bg-blue-50 text-blue-700 border border-blue-200/80 ${sizeClasses}`}>
          <Truck size={iconSize} className="text-blue-600" />
          Partially Received
        </span>
      );
    case 'Awaiting Delivery':
      return (
        <span className={`inline-flex items-center rounded-full bg-amber-50 text-amber-700 border border-amber-200/80 ${sizeClasses}`}>
          <Clock size={iconSize} className="text-amber-600 animate-pulse" />
          Awaiting Delivery
        </span>
      );
    case 'Ordered':
      return (
        <span className={`inline-flex items-center rounded-full bg-sky-50 text-sky-700 border border-sky-200/80 ${sizeClasses}`}>
          <Truck size={iconSize} className="text-sky-600" />
          Ordered
        </span>
      );
    case 'Draft':
      return (
        <span className={`inline-flex items-center rounded-full bg-slate-100 text-slate-700 border border-slate-200 ${sizeClasses}`}>
          <FileEdit size={iconSize} className="text-slate-500" />
          Draft
        </span>
      );
    case 'Cancelled':
      return (
        <span className={`inline-flex items-center rounded-full bg-rose-50 text-rose-700 border border-rose-200 ${sizeClasses}`}>
          <XCircle size={iconSize} className="text-rose-600" />
          Cancelled
        </span>
      );
    default:
      return (
        <span className={`inline-flex items-center rounded-full bg-slate-100 text-slate-700 border border-slate-200 ${sizeClasses}`}>
          <AlertCircle size={iconSize} />
          {status}
        </span>
      );
  }
}
