'use client';

import React from 'react';
import { Layers, CheckCircle2, GitBranch } from 'lucide-react';

export function VersionCard() {
  return (
    <div className="p-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Layers className="w-5 h-5 text-emerald-600" />
          <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">RBMS Software Build</h3>
        </div>
        <span className="text-xs font-mono font-black text-emerald-700 bg-emerald-100 dark:bg-emerald-950 dark:text-emerald-300 px-2.5 py-0.5 rounded-full">
          v2.4.0 Stable
        </span>
      </div>

      <p className="text-xs text-slate-500 font-medium leading-relaxed">
        Mercibon Ventures Retail & Wholesale Business Management System built with Next.js 16 App Router, React 19, and Tailwind CSS v4.
      </p>

      <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 font-mono">
        <span className="flex items-center gap-1">
          <GitBranch className="w-3.5 h-3.5 text-slate-400" /> Branch: <strong className="text-slate-900 dark:text-white">main</strong>
        </span>
        <span>Build ID: <strong>2026-08-02-FINAL-UI</strong></span>
        <span className="flex items-center gap-1 text-emerald-600 font-bold">
          <CheckCircle2 className="w-3.5 h-3.5" /> Verified
        </span>
      </div>
    </div>
  );
}
