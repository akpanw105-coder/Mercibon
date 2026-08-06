'use client';

import React from 'react';
import { FileQuestion, RotateCcw } from 'lucide-react';

interface EmptyReportStateProps {
  title?: string;
  description?: string;
  onResetFilters?: () => void;
}

export function EmptyReportState({
  title = 'No Report Records Found',
  description = 'No transaction data matches your current date range or category filters. Try resetting your filters to view full report results.',
  onResetFilters,
}: EmptyReportStateProps) {
  return (
    <div className="p-8 sm:p-12 text-center bg-white rounded-2xl border border-dashed border-slate-300 space-y-3">
      <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
        <FileQuestion size={24} />
      </div>

      <div className="max-w-md mx-auto space-y-1">
        <h3 className="text-base font-extrabold text-slate-900">{title}</h3>
        <p className="text-xs text-slate-500 font-medium leading-relaxed">{description}</p>
      </div>

      {onResetFilters && (
        <button
          onClick={onResetFilters}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-slate-900 text-white hover:bg-slate-800 transition-colors shadow-xs"
        >
          <RotateCcw size={14} /> Reset Report Filters
        </button>
      )}
    </div>
  );
}
