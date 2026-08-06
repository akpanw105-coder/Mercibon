'use client';

import React from 'react';
import { DiagnosticMetrics } from '@/lib/mock-settings-data';
import { Cpu, HardDrive, Wifi, Monitor, Layers, Clock, Activity } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';

interface DiagnosticCardProps {
  metrics: DiagnosticMetrics;
}

export function DiagnosticCard({ metrics }: DiagnosticCardProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
      <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-1">
        <div className="flex items-center justify-between text-slate-400">
          <span className="font-bold uppercase text-[10px]">App Version</span>
          <Layers className="w-4 h-4 text-emerald-600" />
        </div>
        <p className="text-base font-black text-slate-900 dark:text-white font-mono">{metrics.appVersion}</p>
        <p className="text-[10px] text-slate-400 font-mono">{metrics.buildHash}</p>
      </div>

      <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-1">
        <div className="flex items-center justify-between text-slate-400">
          <span className="font-bold uppercase text-[10px]">Memory Allocated</span>
          <Cpu className="w-4 h-4 text-indigo-600" />
        </div>
        <p className="text-base font-black text-slate-900 dark:text-white font-mono">{metrics.estimatedMemoryUsage}</p>
        <p className="text-[10px] text-slate-400 font-medium">Node.js V8 Heap Container</p>
      </div>

      <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-1">
        <div className="flex items-center justify-between text-slate-400">
          <span className="font-bold uppercase text-[10px]">IndexedDB Cache</span>
          <HardDrive className="w-4 h-4 text-purple-600" />
        </div>
        <p className="text-base font-black text-slate-900 dark:text-white font-mono">{metrics.indexedDbStorageUsed}</p>
        <p className="text-[10px] text-slate-400 font-medium">Offline Client Storage</p>
      </div>

      <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-1">
        <div className="flex items-center justify-between text-slate-400">
          <span className="font-bold uppercase text-[10px]">Sync Status</span>
          <Wifi className="w-4 h-4 text-emerald-600" />
        </div>
        <p className="text-base font-black text-emerald-600 dark:text-emerald-400 font-mono">
          {metrics.offlineSyncState}
        </p>
        <p className="text-[10px] text-slate-400 font-mono">{metrics.lastSyncTimestamp}</p>
      </div>
    </div>
  );
}
