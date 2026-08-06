import React from 'react';
import { Users, UserCheck, CreditCard, ShieldAlert, ArrowUpRight, TrendingUp } from 'lucide-react';

interface CustomerSummaryCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  iconType: 'users' | 'active' | 'credit' | 'receivables' | 'overdue' | 'growth';
  trend?: string;
  highlight?: boolean;
}

export function CustomerSummaryCard({
  title,
  value,
  subtitle,
  iconType,
  trend,
  highlight = false,
}: CustomerSummaryCardProps) {
  const getIcon = () => {
    switch (iconType) {
      case 'users':
        return <Users className="w-5 h-5 text-emerald-600" />;
      case 'active':
        return <UserCheck className="w-5 h-5 text-teal-600" />;
      case 'credit':
        return <CreditCard className="w-5 h-5 text-blue-600" />;
      case 'receivables':
        return <ArrowUpRight className="w-5 h-5 text-amber-600" />;
      case 'overdue':
        return <ShieldAlert className="w-5 h-5 text-rose-600" />;
      case 'growth':
        return <TrendingUp className="w-5 h-5 text-indigo-600" />;
      default:
        return <Users className="w-5 h-5 text-slate-600" />;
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
        <div className="flex items-baseline justify-between gap-1">
          <h3
            className={`text-xl sm:text-2xl font-black tracking-tight ${
              highlight ? 'text-white' : 'text-slate-900'
            }`}
          >
            {value}
          </h3>
          {trend && (
            <span
              className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                highlight
                  ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                  : 'bg-emerald-50 text-emerald-700 border-emerald-200'
              }`}
            >
              {trend}
            </span>
          )}
        </div>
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
