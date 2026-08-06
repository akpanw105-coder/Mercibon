'use client';

import React, { useState } from 'react';
import { TrendingUp, BarChart3, PieChart, ArrowUpRight } from 'lucide-react';
import { salesTrendData } from '@/lib/mock-dashboard-data';

export function SalesOverview() {
  const [timeframe, setTimeframe] = useState<'daily' | 'weekly' | 'monthly'>('weekly');

  const topProducts = [
    { name: 'Eggs (Crates)', amount: '₦1,420,000', percentage: '32%', units: '355 Crates' },
    { name: 'Foreign Rice 50kg', amount: '₦1,170,000', percentage: '26%', units: '18 Bags' },
    { name: 'Yellow Garri (50kg)', amount: '₦850,000', percentage: '19%', units: '19 Bags' },
    { name: 'Palm Oil 25L', amount: '₦620,000', percentage: '14%', units: '21 Jerrycans' },
    { name: 'Crayfish (Paint Buckets)', amount: '₦390,000', percentage: '9%', units: '52 Buckets' },
  ];

  const maxSales = Math.max(...salesTrendData.map((d) => d.sales));

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
      {/* Main Sales Trend Visualizer */}
      <div className="lg:col-span-2 bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/80 shadow-sm flex flex-col justify-between space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
          <div>
            <div className="flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-emerald-600" />
              <h2 className="text-sm font-bold text-slate-900 tracking-tight">Sales & Revenue Trend</h2>
            </div>
            <p className="text-[11px] text-slate-500">Gross sales vs estimated net profit breakdown</p>
          </div>

          <div className="flex items-center bg-slate-100 p-1 rounded-xl self-start sm:self-auto text-xs font-semibold">
            <button
              type="button"
              onClick={() => setTimeframe('daily')}
              className={`px-2.5 py-1 rounded-lg transition-colors ${
                timeframe === 'daily' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              Daily
            </button>
            <button
              type="button"
              onClick={() => setTimeframe('weekly')}
              className={`px-2.5 py-1 rounded-lg transition-colors ${
                timeframe === 'weekly' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              Weekly
            </button>
            <button
              type="button"
              onClick={() => setTimeframe('monthly')}
              className={`px-2.5 py-1 rounded-lg transition-colors ${
                timeframe === 'monthly' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              Monthly
            </button>
          </div>
        </div>

        {/* Custom Responsive SVG / HTML Bar Chart Visualizer */}
        <div className="space-y-2">
          <div className="h-44 flex items-end justify-between gap-2 pt-4 px-2">
            {salesTrendData.map((item) => {
              const heightPercent = Math.round((item.sales / maxSales) * 100);
              const profitPercent = Math.round((item.profit / maxSales) * 100);

              return (
                <div key={item.label} className="flex-1 flex flex-col items-center h-full justify-end group">
                  <div className="w-full max-w-[36px] bg-slate-100 rounded-t-lg relative h-full flex items-end justify-center">
                    {/* Sales bar */}
                    <div
                      style={{ height: `${heightPercent}%` }}
                      className="w-full bg-gradient-to-t from-emerald-600 to-teal-500 rounded-t-lg transition-all duration-300 group-hover:brightness-110 relative"
                    >
                      {/* Profit inner bar */}
                      <div
                        style={{ height: `${(profitPercent / heightPercent) * 100}%` }}
                        className="w-full bg-teal-800/60 rounded-t-sm absolute bottom-0 left-0"
                      />
                    </div>
                  </div>
                  <span className="text-[10px] font-bold text-slate-500 mt-2">{item.label}</span>
                  <span className="text-[9px] font-medium text-slate-400 opacity-0 group-hover:opacity-100 transition-opacity">
                    ₦{(item.sales / 1000).toFixed(0)}k
                  </span>
                </div>
              );
            })}
          </div>

          <div className="flex items-center justify-center gap-6 pt-2 text-[11px] font-semibold text-slate-600">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-emerald-600 rounded-xs" />
              <span>Gross Sales (₦)</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-teal-800 rounded-xs" />
              <span>Net Profit (₦)</span>
            </div>
          </div>
        </div>

        <div className="bg-emerald-50/60 border border-emerald-200/80 rounded-xl p-3 flex items-center justify-between text-xs">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-emerald-700" />
            <span className="text-slate-700 font-medium">
              Peak trading day: <strong className="text-slate-900">Saturday (₦610,000)</strong> driven by wholesale garri & egg orders.
            </span>
          </div>
          <button
            type="button"
            onClick={() => alert('Opening detailed Sales Performance Analytics...')}
            className="text-emerald-800 font-bold hover:underline shrink-0 text-[11px] flex items-center gap-0.5"
          >
            Full Analytics <ArrowUpRight className="w-3 h-3" />
          </button>
        </div>
      </div>

      {/* Top Selling Products Column */}
      <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/80 shadow-sm flex flex-col justify-between space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <PieChart className="w-5 h-5 text-teal-600" />
            <h2 className="text-sm font-bold text-slate-900 tracking-tight">Top Selling Products</h2>
          </div>
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">This Week</span>
        </div>

        <div className="space-y-3">
          {topProducts.map((prod, idx) => (
            <div key={prod.name} className="space-y-1">
              <div className="flex items-center justify-between text-xs font-semibold">
                <span className="text-slate-800 truncate max-w-[150px]">
                  {idx + 1}. {prod.name}
                </span>
                <span className="text-slate-900 font-bold">{prod.amount}</span>
              </div>
              <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden flex">
                <div
                  style={{ width: prod.percentage }}
                  className="bg-gradient-to-r from-emerald-500 to-teal-600 h-full rounded-full"
                />
              </div>
              <div className="flex justify-between text-[10px] text-slate-400 font-medium">
                <span>{prod.units} sold</span>
                <span className="text-emerald-700 font-bold">{prod.percentage} of total</span>
              </div>
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={() => alert('Viewing top product performance report...')}
          className="w-full py-2 bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 rounded-xl text-xs font-bold transition-colors text-center"
        >
          View All Product Sales Rankings
        </button>
      </div>
    </div>
  );
}
