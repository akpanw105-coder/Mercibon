'use client';

import React from 'react';
import { mockBusinessInsights } from '@/lib/mock-reports-data';
import { Sparkles, TrendingUp, TrendingDown, Minus, Lightbulb, ShieldCheck } from 'lucide-react';

export function BusinessInsightsCard() {
  return (
    <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-4">
      <div className="flex items-center justify-between border-b border-slate-100 pb-3">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-xl bg-amber-500 text-white shadow-xs">
            <Lightbulb size={18} />
          </div>
          <div>
            <h3 className="text-sm font-extrabold text-slate-900">Mercibon Business Intelligence Insights</h3>
            <p className="text-xs text-slate-500 font-medium">
              Automated analytical recommendations & key operational highlights
            </p>
          </div>
        </div>
        <span className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 text-[10px] font-black uppercase tracking-wider">
          8 Key Signals
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        {mockBusinessInsights.map((insight) => (
          <div
            key={insight.id}
            className="p-3.5 rounded-xl bg-slate-50/80 border border-slate-200/80 space-y-2 hover:border-slate-300 transition-all"
          >
            <div className="flex items-start justify-between gap-2">
              <span className="text-[10px] font-extrabold uppercase tracking-wide text-slate-400">
                {insight.category} Insight
              </span>
              <span className="px-2 py-0.5 rounded-md bg-slate-900 text-emerald-400 text-[10px] font-bold">
                {insight.badge}
              </span>
            </div>

            <div className="space-y-0.5">
              <h4 className="text-xs font-bold text-slate-500">{insight.title}</h4>
              <div className="text-sm font-black text-slate-900">{insight.value}</div>
            </div>

            <p className="text-xs text-slate-600 font-medium leading-relaxed">
              {insight.description}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
