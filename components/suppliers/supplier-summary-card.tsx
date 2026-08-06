import React from 'react';
import { Truck, Package, Calendar, ArrowDownRight, Clock, Building2 } from 'lucide-react';

interface SupplierSummaryCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  iconType: 'suppliers' | 'products' | 'deliveries' | 'payables' | 'pending';
  highlight?: boolean;
}

export function SupplierSummaryCard({
  title,
  value,
  subtitle,
  iconType,
  highlight = false,
}: SupplierSummaryCardProps) {
  const getIcon = () => {
    switch (iconType) {
      case 'suppliers':
        return <Truck className="w-5 h-5 text-emerald-600" />;
      case 'products':
        return <Package className="w-5 h-5 text-teal-600" />;
      case 'deliveries':
        return <Calendar className="w-5 h-5 text-indigo-600" />;
      case 'payables':
        return <ArrowDownRight className="w-5 h-5 text-rose-600" />;
      case 'pending':
        return <Clock className="w-5 h-5 text-amber-600" />;
      default:
        return <Building2 className="w-5 h-5 text-slate-600" />;
    }
  };

  return (
    <div
      className={`rounded-2xl p-4 sm:p-5 border transition-all flex flex-col justify-between ${
        highlight
          ? 'bg-gradient-to-br from-slate-900 to-slate-800 text-white border-slate-700 shadow-md'
          : 'bg-white rounded-2xl border-slate-200/80 shadow-xs hover:shadow-md'
      }`}
    >
      <div className="flex items-center justify-between">
        <span
          className={`text-[11px] font-bold uppercase tracking-wider ${
            highlight ? 'text-slate-300' : 'text-slate-500'
          }`}
        >
          {title}
        </span>
        <div className={`p-2 rounded-xl ${highlight ? 'bg-slate-800' : 'bg-slate-100'}`}>
          {getIcon()}
        </div>
      </div>

      <div className="mt-3">
        <h3
          className={`text-xl sm:text-2xl font-black tracking-tight ${
            highlight ? 'text-white' : 'text-slate-900'
          }`}
        >
          {value}
        </h3>
        {subtitle && (
          <p
            className={`text-[11px] font-medium mt-0.5 ${
              highlight ? 'text-slate-400' : 'text-slate-500'
            }`}
          >
            {subtitle}
          </p>
        )}
      </div>
    </div>
  );
}
