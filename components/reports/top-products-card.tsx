'use client';

import React from 'react';
import { mockProfitabilityItems } from '@/lib/mock-reports-data';
import { Package, Award, ArrowUpRight } from 'lucide-react';

export function TopProductsCard() {
  const sortedByRevenue = [...mockProfitabilityItems].sort((a, b) => b.totalRevenue - a.totalRevenue);

  return (
    <div className="p-4 sm:p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-4">
      <div className="flex items-center justify-between border-b border-slate-100 pb-3">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-xl bg-emerald-600 text-white shadow-xs">
            <Award size={18} />
          </div>
          <div>
            <h3 className="text-sm font-extrabold text-slate-900">Top Fast-Moving Products</h3>
            <p className="text-xs text-slate-500 font-medium">Ranked by overall monthly sales volume</p>
          </div>
        </div>
        <span className="text-xs font-bold text-emerald-600">Revenue Leaderboards</span>
      </div>

      <div className="space-y-2.5">
        {sortedByRevenue.map((item, index) => (
          <div
            key={item.id}
            className="p-3 rounded-xl bg-slate-50/70 border border-slate-200/60 flex items-center justify-between gap-3 hover:bg-slate-100/80 transition-colors"
          >
            <div className="flex items-center gap-3">
              <span className="w-6 h-6 rounded-full bg-slate-900 text-white text-xs font-black flex items-center justify-center shrink-0">
                #{index + 1}
              </span>
              <div>
                <h4 className="text-xs font-bold text-slate-900 line-clamp-1">{item.productName}</h4>
                <div className="flex items-center gap-2 text-[10px] text-slate-500 font-medium">
                  <span>{item.category}</span>
                  <span>•</span>
                  <span>{item.unitsSold} units sold</span>
                </div>
              </div>
            </div>

            <div className="text-right shrink-0">
              <div className="text-xs font-black text-slate-900">
                ₦{item.totalRevenue.toLocaleString()}
              </div>
              <div className="text-[10px] font-extrabold text-emerald-600">
                +₦{item.grossProfit.toLocaleString()} GP ({item.marginPercent}%)
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
