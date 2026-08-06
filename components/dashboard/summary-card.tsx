import React from 'react';
import {
  TrendingUp,
  TrendingDown,
  ShoppingBag,
  DollarSign,
  Package,
  Wallet,
  Building2,
  AlertTriangle,
  Receipt,
  CreditCard,
} from 'lucide-react';
import { SummaryMetric } from '@/lib/mock-dashboard-data';

interface SummaryCardsProps {
  metrics: SummaryMetric[];
}

export function SummaryCards({ metrics }: SummaryCardsProps) {
  const getIcon = (iconName: SummaryMetric['iconName']) => {
    switch (iconName) {
      case 'sales':
        return <ShoppingBag className="w-5 h-5 text-emerald-600" />;
      case 'profit':
        return <TrendingUp className="w-5 h-5 text-teal-600" />;
      case 'inventory':
        return <Package className="w-5 h-5 text-slate-700" />;
      case 'cash':
        return <Wallet className="w-5 h-5 text-amber-600" />;
      case 'bank':
        return <Building2 className="w-5 h-5 text-blue-600" />;
      case 'credit':
        return <CreditCard className="w-5 h-5 text-rose-600" />;
      case 'lowstock':
        return <AlertTriangle className="w-5 h-5 text-amber-500" />;
      case 'expense':
        return <Receipt className="w-5 h-5 text-purple-600" />;
      default:
        return <DollarSign className="w-5 h-5 text-emerald-600" />;
    }
  };

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
      {metrics.map((metric) => (
        <div
          key={metric.id}
          className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/80 shadow-sm hover:shadow-md transition-all group relative overflow-hidden flex flex-col justify-between"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider truncate">
              {metric.title}
            </span>
            <div className="p-2.5 rounded-xl bg-slate-100 group-hover:scale-105 transition-transform shrink-0">
              {getIcon(metric.iconName)}
            </div>
          </div>

          <div className="mt-3 min-w-0">
            <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight break-words min-w-0">
              {metric.value}
            </h2>
            <p className="text-[11px] font-medium text-slate-500 mt-0.5 break-words">
              {metric.subtext}
            </p>
          </div>

          <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between text-[11px]">
            <span
              className={`font-semibold flex items-center gap-1 ${
                metric.isPositive ? 'text-emerald-700' : 'text-rose-600'
              }`}
            >
              {metric.isPositive ? (
                <TrendingUp className="w-3.5 h-3.5" />
              ) : (
                <TrendingDown className="w-3.5 h-3.5" />
              )}
              {metric.change}
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}
