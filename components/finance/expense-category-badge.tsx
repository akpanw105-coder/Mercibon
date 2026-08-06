'use client';

import React from 'react';
import { ExpenseCategoryView } from '@/lib/finance-view';
import {
  Truck,
  Fuel,
  PackageCheck,
  Building,
  Users,
  HeartHandshake,
  Zap,
  Wifi,
  Package,
  Wrench,
  Shield,
  HelpCircle,
} from 'lucide-react';

interface ExpenseCategoryBadgeProps {
  category: ExpenseCategoryView;
  size?: 'sm' | 'md';
}

export function ExpenseCategoryBadge({ category, size = 'sm' }: ExpenseCategoryBadgeProps) {
  const getCategoryStyles = (cat: ExpenseCategoryView) => {
    switch (cat) {
      case 'Transportation':
        return { bg: 'bg-amber-50 text-amber-800 border-amber-200', icon: Truck };
      case 'Fuel':
        return { bg: 'bg-orange-50 text-orange-800 border-orange-200', icon: Fuel };
      case 'Loading & Offloading':
        return { bg: 'bg-blue-50 text-blue-800 border-blue-200', icon: PackageCheck };
      case 'Shop Rent':
        return { bg: 'bg-indigo-50 text-indigo-800 border-indigo-200', icon: Building };
      case 'Staff Salary':
        return { bg: 'bg-emerald-50 text-emerald-800 border-emerald-200', icon: Users };
      case 'Staff Welfare':
        return { bg: 'bg-rose-50 text-rose-800 border-rose-200', icon: HeartHandshake };
      case 'Electricity':
        return { bg: 'bg-yellow-50 text-yellow-800 border-yellow-200', icon: Zap };
      case 'Internet':
        return { bg: 'bg-cyan-50 text-cyan-800 border-cyan-200', icon: Wifi };
      case 'Packaging Materials':
        return { bg: 'bg-purple-50 text-purple-800 border-purple-200', icon: Package };
      case 'Shop Maintenance':
      case 'Equipment Repairs':
        return { bg: 'bg-teal-50 text-teal-800 border-teal-200', icon: Wrench };
      case 'Security':
        return { bg: 'bg-slate-100 text-slate-800 border-slate-300', icon: Shield };
      default:
        return { bg: 'bg-slate-50 text-slate-700 border-slate-200', icon: HelpCircle };
    }
  };

  const style = getCategoryStyles(category);
  const Icon = style.icon;

  const isSm = size === 'sm';

  return (
    <span
      className={`inline-flex items-center gap-1.5 font-bold rounded-lg border ${style.bg} ${
        isSm ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-1 text-xs'
      }`}
    >
      <Icon size={isSm ? 12 : 14} />
      <span>{category}</span>
    </span>
  );
}
