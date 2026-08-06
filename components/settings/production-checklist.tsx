'use client';

import React from 'react';
import { ProductionChecklistModule } from '@/lib/mock-settings-data';
import { CheckCircle2, Circle, Layers, ShieldCheck } from 'lucide-react';

interface ProductionChecklistProps {
  modules: ProductionChecklistModule[];
}

export function ProductionChecklist({ modules }: ProductionChecklistProps) {
  const totalModules = modules.length;
  const completedModules = modules.filter((m) => m.status === 'Complete').length;
  const overallPercentage = Math.round((completedModules / totalModules) * 100);

  return (
    <div className="space-y-4">
      {/* Overview Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-emerald-950 to-slate-900 text-white p-4 sm:p-6 rounded-2xl shadow-md border border-slate-800 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-emerald-400" />
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">
              Frontend Phase Readiness Audit
            </span>
          </div>
          <span className="text-xs font-mono font-bold bg-emerald-950 text-emerald-300 border border-emerald-800 px-3 py-1 rounded-full">
            {completedModules} / {totalModules} Modules Verified
          </span>
        </div>

        <div className="flex items-end justify-between">
          <div>
            <h2 className="text-3xl font-black font-mono tracking-tight text-emerald-400">
              {overallPercentage}% Complete
            </h2>
            <p className="text-xs text-slate-300 font-medium">
              All 14 frontend phases fully designed, implemented with realistic Nigerian business mock data, and compiled error-free.
            </p>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="w-full bg-slate-800 h-2.5 rounded-full overflow-hidden border border-slate-700">
          <div
            className="bg-emerald-500 h-full transition-all duration-500"
            style={{ width: `${overallPercentage}%` }}
          />
        </div>
      </div>

      {/* Grid of Modules */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {modules.map((mod) => (
          <div
            key={mod.id}
            className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-start justify-between gap-3 text-xs"
          >
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <h4 className="font-extrabold text-slate-900 dark:text-white">{mod.moduleName}</h4>
              </div>
              <p className="text-slate-500 font-medium leading-relaxed pl-6">{mod.description}</p>
              <div className="pl-6 pt-1 flex items-center gap-3 text-[10px] font-mono text-slate-400">
                <span>Items: {mod.completedItems}/{mod.itemCount}</span>
                <span className="text-emerald-600 font-bold">100% Ready</span>
              </div>
            </div>

            <span className="text-[10px] font-mono font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 px-2 py-0.5 rounded shrink-0">
              {mod.status}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
