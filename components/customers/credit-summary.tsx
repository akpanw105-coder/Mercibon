import React from 'react';
import { ShieldAlert, CreditCard, CheckCircle2, AlertTriangle, TrendingDown, DollarSign } from 'lucide-react';

interface CreditSummaryProps {
  creditLimit: number;
  outstandingBalance: number;
  customerName?: string;
  className?: string;
}

export function CreditSummary({
  creditLimit,
  outstandingBalance,
  customerName,
  className = '',
}: CreditSummaryProps) {
  const availableCredit = Math.max(0, creditLimit - outstandingBalance);
  const creditUsagePercent = creditLimit > 0 ? Math.min(100, Math.round((outstandingBalance / creditLimit) * 100)) : 0;

  let alertLevel: 'safe' | 'warning' | 'danger' = 'safe';
  if (creditUsagePercent >= 90) alertLevel = 'danger';
  else if (creditUsagePercent >= 50) alertLevel = 'warning';

  return (
    <div className={`bg-white rounded-2xl p-5 border border-slate-200/90 shadow-sm space-y-4 ${className}`}>
      <div className="flex items-center justify-between border-b border-slate-100 pb-3">
        <div className="flex items-center gap-2">
          <CreditCard className="w-5 h-5 text-emerald-600" />
          <h3 className="text-sm font-extrabold text-slate-900 tracking-tight">
            Store Credit & Debt Overview
          </h3>
        </div>
        {customerName && (
          <span className="text-xs font-bold text-slate-500 bg-slate-100 px-2.5 py-0.5 rounded-full">
            {customerName}
          </span>
        )}
      </div>

      {/* 3 Metric Pills */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/80">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
            Approved Limit
          </span>
          <span className="text-lg font-black text-slate-900 font-mono">
            ₦{creditLimit.toLocaleString()}
          </span>
        </div>

        <div className="bg-amber-50/70 p-3 rounded-xl border border-amber-200/80">
          <span className="text-[10px] font-bold text-amber-800 uppercase tracking-wider block">
            Outstanding Balance
          </span>
          <span className="text-lg font-black text-amber-900 font-mono">
            ₦{outstandingBalance.toLocaleString()}
          </span>
        </div>

        <div className="bg-emerald-50/70 p-3 rounded-xl border border-emerald-200/80">
          <span className="text-[10px] font-bold text-emerald-800 uppercase tracking-wider block">
            Available Credit
          </span>
          <span className="text-lg font-black text-emerald-900 font-mono">
            ₦{availableCredit.toLocaleString()}
          </span>
        </div>
      </div>

      {/* Credit Utilization Bar */}
      {creditLimit > 0 && (
        <div className="space-y-1.5 pt-1">
          <div className="flex justify-between text-xs font-bold">
            <span className="text-slate-600">Credit Utilization:</span>
            <span
              className={
                alertLevel === 'danger'
                  ? 'text-rose-600'
                  : alertLevel === 'warning'
                  ? 'text-amber-600'
                  : 'text-emerald-600'
              }
            >
              {creditUsagePercent}% Used
            </span>
          </div>

          <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden border border-slate-200/60">
            <div
              className={`h-full transition-all duration-500 rounded-full ${
                alertLevel === 'danger'
                  ? 'bg-rose-500'
                  : alertLevel === 'warning'
                  ? 'bg-amber-500'
                  : 'bg-emerald-500'
              }`}
              style={{ width: `${creditUsagePercent}%` }}
            />
          </div>
        </div>
      )}

      {/* Alerts Banner */}
      {alertLevel === 'danger' && (
        <div className="p-3 bg-rose-50 rounded-xl border border-rose-200 flex items-start gap-2 text-xs text-rose-900 font-medium">
          <ShieldAlert className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
          <div>
            <strong className="block font-bold">Critical Credit Risk Warning</strong>
            Outstanding debt has exceeded 90% of the approved credit limit. POS checkout requires managerial override.
          </div>
        </div>
      )}

      {alertLevel === 'warning' && (
        <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 flex items-start gap-2 text-xs text-amber-900 font-medium">
          <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
          <div>
            <strong className="block font-bold">Credit Balance Caution</strong>
            Customer has utilized over 50% of available store credit limit.
          </div>
        </div>
      )}

      {alertLevel === 'safe' && creditLimit > 0 && (
        <div className="p-2.5 bg-emerald-50/60 rounded-xl border border-emerald-200 flex items-center gap-2 text-xs text-emerald-900 font-medium">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>Healthy credit standing. Approved for instant store credit checkout.</span>
        </div>
      )}
    </div>
  );
}
