'use client';

import React from 'react';
import { Building2, ShieldCheck, Heart, Code2 } from 'lucide-react';

export function AboutCard() {
  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-6 shadow-sm space-y-5">
      <div className="flex items-center gap-3">
        <div className="w-12 h-12 rounded-2xl bg-emerald-600 text-white font-black text-xl flex items-center justify-center shadow-md font-mono">
          MV
        </div>
        <div>
          <h2 className="text-xl font-black text-slate-900 dark:text-white tracking-tight">
            Mercibon Ventures RBMS
          </h2>
          <p className="text-xs text-slate-500 font-medium">
            Retail & Wholesale Business Management System
          </p>
        </div>
      </div>

      <p className="text-xs text-slate-600 dark:text-slate-300 font-medium leading-relaxed">
        Mercibon Ventures RBMS is a high-performance, offline-first enterprise management suite specifically engineered for agro-commodity depots, grain wholesalers, and multi-depot retail enterprises in Nigeria.
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs pt-2 border-t border-slate-100 dark:border-slate-800">
        <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-100 dark:border-slate-800 space-y-0.5">
          <span className="text-[10px] text-slate-400 font-bold uppercase block">Business Owner</span>
          <span className="font-extrabold text-slate-900 dark:text-white">Mercy Edet John</span>
        </div>

        <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-100 dark:border-slate-800 space-y-0.5">
          <span className="text-[10px] text-slate-400 font-bold uppercase block">Headquarters</span>
          <span className="font-extrabold text-slate-900 dark:text-white">Etim Edem Park, Calabar</span>
        </div>

        <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-100 dark:border-slate-800 space-y-0.5">
          <span className="text-[10px] text-slate-400 font-bold uppercase block">Frontend Stack</span>
          <span className="font-extrabold text-slate-900 dark:text-white font-mono">Next.js 16 • React 19 • Tailwind v4</span>
        </div>
      </div>
    </div>
  );
}
