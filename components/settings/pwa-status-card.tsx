'use client';

import React from 'react';
import { Smartphone, Wifi, Download, HardDrive, CheckCircle2, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function PwaStatusCard() {
  return (
    <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Smartphone className="w-5 h-5 text-indigo-600" />
          <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
            Progressive Web App (PWA) Manifest
          </h3>
        </div>
        <span className="text-xs font-mono font-bold text-emerald-700 bg-emerald-100 dark:bg-emerald-950 dark:text-emerald-300 px-2.5 py-0.5 rounded">
          Offline Capable
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
        <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-100 dark:border-slate-800 space-y-1">
          <span className="text-[10px] text-slate-400 font-bold uppercase block">App Manifest</span>
          <span className="font-extrabold text-slate-900 dark:text-white flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Standalone Mode
          </span>
        </div>

        <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-100 dark:border-slate-800 space-y-1">
          <span className="text-[10px] text-slate-400 font-bold uppercase block">Service Worker</span>
          <span className="font-extrabold text-slate-900 dark:text-white flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Cache First Strategy
          </span>
        </div>

        <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-100 dark:border-slate-800 space-y-1">
          <span className="text-[10px] text-slate-400 font-bold uppercase block">Offline Storage</span>
          <span className="font-extrabold text-slate-900 dark:text-white flex items-center gap-1 font-mono">
            <HardDrive className="w-3.5 h-3.5 text-purple-600" /> 12.4 MB IndexedDB
          </span>
        </div>
      </div>
    </div>
  );
}
