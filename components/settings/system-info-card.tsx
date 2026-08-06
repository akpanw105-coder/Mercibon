'use client';

import React from 'react';
import { DiagnosticMetrics } from '@/lib/mock-settings-data';
import { Monitor, Globe, Server, Terminal } from 'lucide-react';

interface SystemInfoCardProps {
  metrics: DiagnosticMetrics;
}

export function SystemInfoCard({ metrics }: SystemInfoCardProps) {
  return (
    <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
      <h3 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
        <Terminal className="w-4 h-4 text-emerald-600" /> Environment Details
      </h3>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs font-medium">
        <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-100 dark:border-slate-800 space-y-1">
          <span className="text-[10px] text-slate-400 font-bold uppercase block">Deployment Stack</span>
          <p className="font-extrabold text-slate-900 dark:text-white">{metrics.environment}</p>
        </div>

        <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-100 dark:border-slate-800 space-y-1">
          <span className="text-[10px] text-slate-400 font-bold uppercase block">Browser Engine</span>
          <p className="font-extrabold text-slate-900 dark:text-white font-mono">{metrics.browserName}</p>
        </div>

        <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-100 dark:border-slate-800 space-y-1">
          <span className="text-[10px] text-slate-400 font-bold uppercase block">Display Specs</span>
          <p className="font-extrabold text-slate-900 dark:text-white font-mono">{metrics.screenResolution}</p>
        </div>

        <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-100 dark:border-slate-800 space-y-1">
          <span className="text-[10px] text-slate-400 font-bold uppercase block">Operating Host</span>
          <p className="font-extrabold text-slate-900 dark:text-white font-mono">{metrics.deviceOS}</p>
        </div>
      </div>
    </div>
  );
}
