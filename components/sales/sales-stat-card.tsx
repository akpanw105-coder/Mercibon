import React from 'react';
import { DollarSign, ShoppingCart, TrendingUp, CreditCard, Banknote, ShieldAlert, ArrowUpRight } from 'lucide-react';

interface SalesStatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  iconType: 'today' | 'transactions' | 'average' | 'credit' | 'cash' | 'transfer' | 'pos';
  trend?: string;
}

export function SalesStatCard({
  title,
  value,
  subtitle,
  iconType,
  trend,
}: SalesStatCardProps) {
  const getIcon = () => {
    switch (iconType) {
      case 'today':
        return <DollarSign className="w-5 h-5 text-emerald-600" />;
      case 'transactions':
        return <ShoppingCart className="w-5 h-5 text-teal-600" />;
      case 'average':
        return <TrendingUp className="w-5 h-5 text-blue-600" />;
      case 'credit':
        return <ShieldAlert className="w-5 h-5 text-amber-600" />;
      case 'cash':
        return <Banknote className="w-5 h-5 text-emerald-600" />;
      case 'transfer':
        return <ArrowUpRight className="w-5 h-5 text-indigo-600" />;
      case 'pos':
        return <CreditCard className="w-5 h-5 text-purple-600" />;
      default:
        return <ShoppingCart className="w-5 h-5 text-slate-600" />;
    }
  };

  return (
    <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/80 shadow-sm hover:shadow-md transition-all flex flex-col justify-between">
      <div className="flex items-center justify-between">
        <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
          {title}
        </span>
        <div className="p-2 rounded-xl bg-slate-100">{getIcon()}</div>
      </div>

      <div className="mt-2">
        <div className="flex items-baseline justify-between gap-1">
          <h3 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
            {value}
          </h3>
          {trend && (
            <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
              {trend}
            </span>
          )}
        </div>
        {subtitle && (
          <p className="text-[11px] font-medium text-slate-500 mt-0.5">
            {subtitle}
          </p>
        )}
      </div>
    </div>
  );
}
