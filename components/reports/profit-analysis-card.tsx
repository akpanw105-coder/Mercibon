'use client';

import React from 'react';
import { mockProfitabilityItems } from '@/lib/mock-reports-data';
import { DollarSign, Percent, TrendingUp, ArrowUpRight, ArrowDownRight, Award } from 'lucide-react';

export function ProfitAnalysisCard() {
  const highestProfitProduct = [...mockProfitabilityItems].sort((a, b) => b.grossProfit - a.grossProfit)[0];
  const highestMarginProduct = [...mockProfitabilityItems].sort((a, b) => b.marginPercent - a.marginPercent)[0];
  const lowestMarginProduct = [...mockProfitabilityItems].sort((a, b) => a.marginPercent - b.marginPercent)[0];

  const totalGrossProfit = mockProfitabilityItems.reduce((acc, curr) => acc + curr.grossProfit, 0);
  const totalRevenue = mockProfitabilityItems.reduce((acc, curr) => acc + curr.totalRevenue, 0);
  const avgMargin = Math.round((totalGrossProfit / totalRevenue) * 1000) / 10;

  return (
    <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
        <div>
          <h3 className="text-sm sm:text-base font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
            <DollarSign size={18} className="text-emerald-600" /> Gross & Net Profit Margin Analysis
          </h3>
          <p className="text-xs text-slate-500 font-medium">
            Profit contribution by inventory item and product line
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="px-3 py-1 rounded-xl bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-black">
            Overall Margin: {avgMargin}%
          </span>
        </div>
      </div>

      {/* Key Highlights */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {/* Highest GP Product */}
        <div className="p-3.5 rounded-xl bg-emerald-50/70 border border-emerald-200 space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-extrabold text-emerald-800 uppercase tracking-wider flex items-center gap-1">
              <Award size={12} /> Highest Profit Generator
            </span>
            <ArrowUpRight size={14} className="text-emerald-600" />
          </div>
          <div className="text-xs font-black text-slate-900 line-clamp-1">
            {highestProfitProduct.productName}
          </div>
          <div className="text-sm font-extrabold text-emerald-700">
            ₦{highestProfitProduct.grossProfit.toLocaleString()} GP
          </div>
          <p className="text-[10px] text-slate-500">
            {highestProfitProduct.unitsSold} units sold @ {highestProfitProduct.marginPercent}% margin
          </p>
        </div>

        {/* Highest Margin Product */}
        <div className="p-3.5 rounded-xl bg-blue-50/70 border border-blue-200 space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-extrabold text-blue-800 uppercase tracking-wider flex items-center gap-1">
              <Percent size={12} /> Highest Margin %
            </span>
            <ArrowUpRight size={14} className="text-blue-600" />
          </div>
          <div className="text-xs font-black text-slate-900 line-clamp-1">
            {highestMarginProduct.productName}
          </div>
          <div className="text-sm font-extrabold text-blue-700">
            {highestMarginProduct.marginPercent}% Profit Margin
          </div>
          <p className="text-[10px] text-slate-500">
            Cost: ₦{highestMarginProduct.avgCostPrice.toLocaleString()} | Sell: ₦{highestMarginProduct.avgSellingPrice.toLocaleString()}
          </p>
        </div>

        {/* Lowest Margin Product */}
        <div className="p-3.5 rounded-xl bg-amber-50/70 border border-amber-200 space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-extrabold text-amber-800 uppercase tracking-wider flex items-center gap-1">
              <TrendingUp size={12} /> Margin Optimization Target
            </span>
            <ArrowDownRight size={14} className="text-amber-600" />
          </div>
          <div className="text-xs font-black text-slate-900 line-clamp-1">
            {lowestMarginProduct.productName}
          </div>
          <div className="text-sm font-extrabold text-amber-800">
            {lowestMarginProduct.marginPercent}% Profit Margin
          </div>
          <p className="text-[10px] text-slate-500">
            High volume item with tight markup ceiling
          </p>
        </div>
      </div>

      {/* Table of Product Profitability */}
      <div className="overflow-x-auto border border-slate-200 rounded-xl">
        <table className="w-full text-xs text-left">
          <thead className="bg-slate-50 text-slate-500 font-bold uppercase tracking-wider text-[10px] border-b border-slate-200">
            <tr>
              <th className="p-3">Product Description</th>
              <th className="p-3">Category</th>
              <th className="p-3 text-right">Cost Price</th>
              <th className="p-3 text-right">Selling Price</th>
              <th className="p-3 text-right">Units Sold</th>
              <th className="p-3 text-right">Total Revenue</th>
              <th className="p-3 text-right">Gross Profit</th>
              <th className="p-3 text-right">Margin %</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 font-medium text-slate-800">
            {mockProfitabilityItems.map((item) => (
              <tr key={item.id} className="hover:bg-slate-50/80 transition-colors">
                <td className="p-3 font-bold text-slate-900">{item.productName}</td>
                <td className="p-3 text-slate-500">{item.category}</td>
                <td className="p-3 text-right text-slate-600">₦{item.avgCostPrice.toLocaleString()}</td>
                <td className="p-3 text-right text-slate-900 font-semibold">₦{item.avgSellingPrice.toLocaleString()}</td>
                <td className="p-3 text-right font-bold">{item.unitsSold}</td>
                <td className="p-3 text-right font-bold text-slate-900">₦{item.totalRevenue.toLocaleString()}</td>
                <td className="p-3 text-right font-black text-emerald-600">₦{item.grossProfit.toLocaleString()}</td>
                <td className="p-3 text-right">
                  <span className="px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-800 font-extrabold text-[10px]">
                    {item.marginPercent}%
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
