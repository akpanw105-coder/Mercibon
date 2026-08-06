'use client';

import React from 'react';

interface ExpenseStatusBadgeProps {
  status: 'Paid' | 'Pending' | 'Approved' | 'Rejected';
  size?: 'sm' | 'md';
}

export function ExpenseStatusBadge({ status, size = 'sm' }: ExpenseStatusBadgeProps) {
  const getStyles = (st: string) => {
    switch (st) {
      case 'Paid':
        return 'bg-emerald-100 text-emerald-800 border-emerald-300';
      case 'Approved':
        return 'bg-blue-100 text-blue-800 border-blue-300';
      case 'Pending':
        return 'bg-amber-100 text-amber-800 border-amber-300 animate-pulse';
      case 'Rejected':
        return 'bg-rose-100 text-rose-800 border-rose-300';
      default:
        return 'bg-slate-100 text-slate-700 border-slate-300';
    }
  };

  const isSm = size === 'sm';

  return (
    <span
      className={`inline-flex items-center font-extrabold rounded-full border ${getStyles(status)} ${
        isSm ? 'px-2.5 py-0.5 text-[10px]' : 'px-3 py-1 text-xs'
      }`}
    >
      ● {status}
    </span>
  );
}
