'use client';

import React from 'react';
import { mockNigerianCommodities } from '@/lib/mock-reports-data';
import { PackageCheck, ShoppingBag, TrendingUp, DollarSign, Layers, ArrowUpRight } from 'lucide-react';

export function NigerianCommodityAnalyticsSection() {
  const totalRevenue = mockNigerianCommodities.reduce((acc, curr) => acc + curr.revenueGenerated, 0);
  const totalProfit = mockNigerianCommodities.reduce((acc, curr) => acc + curr.estimatedProfit, 0);
  const totalUnitsSold = mockNigerianCommodities.reduce((acc, curr) => acc + curr.unitsSold, 0);

  return (
    <div className="p-5 rounded-2xl bg-gradient-to-br from-slate-900 to-slate-800 text-white shadow-xl space-y-5 border border-slate-800">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-700/80 pb-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 text-[10px] font-black uppercase tracking-wider border border-emerald-500/30">
            <Layers size={12} /> Nigerian Commodity Trade Performance
          </div>
          <h3 className="text-lg font-black tracking-tight text-white flex items-center gap-2">
            Staple Foods & Fast-Moving Goods Analytics
          </h3>
          <p className="text-xs text-slate-400">
            Performance breakdown for Eggs (Crates/Half Crates/Pieces), Garri 50kg, Parboiled Rice, Beans, Oils & Crayfish
          </p>
        </div>

        {/* Total Summary Pills */}
        <div className="flex items-center gap-2">
          <div className="px-3 py-1.5 rounded-xl bg-slate-800 border border-slate-700 text-right">
            <div className="text-[10px] uppercase font-bold text-slate-400">Commodity Revenue</div>
            <div className="text-sm font-black text-emerald-400">
              ₦{totalRevenue.toLocaleString()}
            </div>
          </div>
          <div className="px-3 py-1.5 rounded-xl bg-slate-800 border border-slate-700 text-right">
            <div className="text-[10px] uppercase font-bold text-slate-400">Gross Margin</div>
            <div className="text-sm font-black text-amber-400">
              ₦{totalProfit.toLocaleString()}
            </div>
          </div>
        </div>
      </div>

      {/* Grid of Commodity Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3.5">
        {mockNigerianCommodities.map((item) => (
          <div
            key={item.id}
            className="p-3.5 rounded-xl bg-slate-800/80 border border-slate-700/80 hover:border-emerald-500/50 transition-all space-y-3"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-wider">
                  {item.category}
                </span>
                <h4 className="text-xs font-black text-white leading-tight">{item.name}</h4>
                <span className="text-[10px] font-semibold text-slate-400">
                  Trade Unit: {item.unit}
                </span>
              </div>
              <span className="px-2 py-0.5 rounded-md bg-emerald-950 text-emerald-300 text-[10px] font-black border border-emerald-800">
                {item.marginPercentage}% Margin
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-700/60 text-xs">
              <div>
                <span className="text-[10px] text-slate-400 block font-semibold">Units Sold</span>
                <span className="font-extrabold text-slate-200">
                  {item.unitsSold.toLocaleString()} {item.unit.split(' ')[0]}s
                </span>
              </div>
              <div>
                <span className="text-[10px] text-slate-400 block font-semibold">Stock In Hand</span>
                <span className="font-extrabold text-amber-300">
                  {item.currentStock} remaining
                </span>
              </div>
              <div>
                <span className="text-[10px] text-slate-400 block font-semibold">Revenue</span>
                <span className="font-extrabold text-emerald-400">
                  ₦{item.revenueGenerated.toLocaleString()}
                </span>
              </div>
              <div>
                <span className="text-[10px] text-slate-400 block font-semibold">Est. Profit</span>
                <span className="font-extrabold text-white">
                  ₦{item.estimatedProfit.toLocaleString()}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
