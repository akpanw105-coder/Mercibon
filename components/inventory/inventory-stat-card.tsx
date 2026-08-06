import React from 'react';
import { Package, DollarSign, AlertTriangle, Layers, Layers3, Coins, TrendingUp, Percent, RefreshCw } from 'lucide-react';

interface InventoryStatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  iconType:
    | 'total'
    | 'value'
    | 'lowstock'
    | 'out'
    | 'categories'
    | 'units'
    | 'cost'
    | 'profit'
    | 'margin'
    | 'turnover';
  accentColor?: string;
}

export function InventoryStatCard({
  title,
  value,
  subtitle,
  iconType,
}: InventoryStatCardProps) {
  const getIcon = () => {
    switch (iconType) {
      case 'total':
        return <Package className="w-5 h-5 text-emerald-600" />;
      case 'value':
        return <DollarSign className="w-5 h-5 text-teal-600" />;
      case 'lowstock':
        return <AlertTriangle className="w-5 h-5 text-amber-600" />;
      case 'out':
        return <AlertTriangle className="w-5 h-5 text-rose-600" />;
      case 'categories':
        return <Layers className="w-5 h-5 text-blue-600" />;
      case 'cost':
        return <Coins className="w-5 h-5 text-teal-600" />;
      case 'profit':
        return <TrendingUp className="w-5 h-5 text-emerald-600" />;
      case 'margin':
        return <Percent className="w-5 h-5 text-blue-600" />;
      case 'turnover':
        return <RefreshCw className="w-5 h-5 text-violet-600" />;
      default:
        return <Layers3 className="w-5 h-5 text-slate-700" />;
    }
  };

  return (
    <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/80 shadow-sm hover:shadow-md transition-all flex flex-col justify-between">
      <div className="flex items-center justify-between">
        <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
          {title}
        </span>
        <div className="p-2 rounded-xl bg-slate-100">{getIcon()}</div>
      </div>

      <div className="mt-2">
        <h3 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
          {value}
        </h3>
        {subtitle && (
          <p className="text-[11px] font-medium text-slate-500 mt-0.5">
            {subtitle}
          </p>
        )}
      </div>
    </div>
  );
}
