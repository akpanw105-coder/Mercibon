import React from 'react';
import { ShieldCheck, AlertTriangle, ShieldAlert, Info } from 'lucide-react';
import type { InventoryValidationReportView } from '@/lib/inventory-intelligence';

const CATEGORY_LABELS: Record<string, string> = {
  'negative-stock': 'Negative Stock',
  'invalid-movement': 'Invalid Movements',
  'missing-product': 'Missing Products',
  'duplicate-reference': 'Duplicate References',
  'product-without-category': 'No Category',
  'invalid-unit-conversion': 'Unit Conversions',
  'orphaned-record': 'Orphaned Records',
};

interface ValidationReportProps {
  report: InventoryValidationReportView;
}

/** Read-only data-quality report: nothing here repairs or writes data. */
export function ValidationReport({ report }: ValidationReportProps) {
  const totalIssues = report.errorCount + report.warningCount;

  return (
    <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/80 shadow-sm space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
        <div className="flex items-center gap-2">
          {totalIssues === 0 ? (
            <ShieldCheck className="w-5 h-5 text-emerald-600" />
          ) : (
            <ShieldAlert className="w-5 h-5 text-rose-600" />
          )}
          <div>
            <h2 className="text-sm font-bold text-slate-900 tracking-tight">
              Inventory Validation Report
            </h2>
            <p className="text-[11px] text-slate-500">
              Read-only scan for data-quality issues — no data was modified
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 self-start sm:self-auto">
          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-100 text-rose-800 border border-rose-300">
            {report.errorCount} errors
          </span>
          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 border border-amber-300">
            {report.warningCount} warnings
          </span>
        </div>
      </div>

      {totalIssues === 0 ? (
        <div className="flex flex-col items-center gap-2 py-8 text-center">
          <ShieldCheck className="w-8 h-8 text-emerald-300" />
          <p className="text-sm font-bold text-slate-800">No Inventory Issues Detected</p>
          <p className="text-xs text-slate-500 max-w-sm">
            Stock levels, movements and references all passed the data-quality checks.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-1.5">
            {Object.entries(report.totals)
              .filter(([, count]) => count > 0)
              .map(([category, count]) => (
                <span
                  key={category}
                  className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200"
                >
                  {CATEGORY_LABELS[category] ?? category}: {count}
                </span>
              ))}
          </div>

          <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
            {report.issues.map((issue, index) => (
              <div
                key={`${issue.category}-${index}`}
                className="flex items-start gap-2.5 rounded-xl border border-slate-100 bg-slate-50/60 px-3 py-2.5"
              >
                {issue.severity === 'error' ? (
                  <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                ) : (
                  <Info className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                )}
                <div className="text-xs min-w-0">
                  <p className="font-bold text-slate-800">{issue.message}</p>
                  <p className="text-[10px] text-slate-500 mt-0.5">
                    {[issue.productName, issue.referenceType, issue.referenceId]
                      .filter(Boolean)
                      .join(' · ') || '—'}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
