'use client';

import React from 'react';
import { BarChart3 } from 'lucide-react';

export function LoadingReport() {
  return (
    <div className="space-y-6 animate-pulse p-4">
      {/* Skeleton Header */}
      <div className="flex items-center justify-between border-b border-slate-200 pb-4">
        <div className="space-y-2">
          <div className="h-6 w-48 bg-slate-200 rounded-lg" />
          <div className="h-4 w-72 bg-slate-100 rounded-lg" />
        </div>
        <div className="h-9 w-32 bg-slate-200 rounded-xl" />
      </div>

      {/* Skeleton Summary Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="p-4 rounded-2xl bg-slate-100 h-28 space-y-3">
            <div className="h-3 w-20 bg-slate-200 rounded-md" />
            <div className="h-7 w-32 bg-slate-300 rounded-lg" />
            <div className="h-3 w-24 bg-slate-200 rounded-md" />
          </div>
        ))}
      </div>

      {/* Skeleton Table */}
      <div className="p-6 rounded-2xl bg-white border border-slate-200 space-y-4">
        <div className="flex items-center justify-between">
          <div className="h-5 w-40 bg-slate-200 rounded-md" />
          <div className="h-4 w-20 bg-slate-100 rounded-md" />
        </div>
        <div className="space-y-3">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="h-10 w-full bg-slate-50 rounded-xl border border-slate-100" />
          ))}
        </div>
      </div>
    </div>
  );
}
