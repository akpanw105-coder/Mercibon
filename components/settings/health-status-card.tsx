'use client';

import React from 'react';
import { ShieldCheck, Activity, CheckCircle2, Zap } from 'lucide-react';

interface HealthStatusCardProps {
  score: number;
}

export function HealthStatusCard({ score }: HealthStatusCardProps) {
  return (
    <div className="bg-gradient-to-br from-slate-900 via-emerald-950 to-slate-900 text-white p-4 sm:p-6 rounded-2xl border border-slate-800 shadow-md space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Activity className="w-5 h-5 text-emerald-400" />
          <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">
            System Health Index
          </span>
        </div>
        <span className="text-xs font-mono font-bold text-slate-400">All Systems Nominal</span>
      </div>

      <div className="flex items-end justify-between">
        <div>
          <span className="text-4xl font-black text-emerald-400 font-mono tracking-tight">{score}%</span>
          <p className="text-xs text-slate-300 font-medium mt-1">
            Optimized for low-latency POS checkout & offline mutation syncing
          </p>
        </div>

        <div className="p-3 bg-emerald-900/60 rounded-xl border border-emerald-700/60 flex items-center gap-2">
          <Zap className="w-5 h-5 text-emerald-300" />
          <span className="text-xs font-bold text-emerald-100">0 Critical Errors</span>
        </div>
      </div>
    </div>
  );
}
