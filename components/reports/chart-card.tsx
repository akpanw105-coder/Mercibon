'use client';

import React from 'react';

export interface ChartBarData {
  label: string;
  value: number;
  formattedValue?: string;
  color?: string;
  secondaryValue?: number;
}

interface ChartCardProps {
  title: string;
  subtitle?: string;
  data: ChartBarData[];
  chartType?: 'bar' | 'line' | 'pie';
  height?: number;
}

export function ChartCard({
  title,
  subtitle,
  data,
  chartType = 'bar',
}: ChartCardProps) {
  const maxValue = Math.max(...data.map((d) => d.value), 1);

  return (
    <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-4">
      <div>
        <h4 className="text-xs uppercase font-extrabold tracking-wider text-slate-500">{title}</h4>
        {subtitle && <p className="text-xs text-slate-500 font-medium">{subtitle}</p>}
      </div>

      {chartType === 'bar' && (
        <div className="space-y-3 pt-2">
          {data.map((item, idx) => {
            const pct = Math.round((item.value / maxValue) * 100);
            return (
              <div key={idx} className="space-y-1">
                <div className="flex items-center justify-between text-xs font-bold text-slate-800">
                  <span className="truncate max-w-[180px]">{item.label}</span>
                  <span>{item.formattedValue || item.value.toLocaleString()}</span>
                </div>
                <div className="h-3 w-full bg-slate-100 rounded-full overflow-hidden flex">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      item.color || 'bg-emerald-600'
                    }`}
                    style={{ width: `${Math.max(pct, 4)}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}

      {chartType === 'line' && (
        <div className="pt-2 space-y-4">
          <div className="flex items-end justify-between gap-1.5 h-36 pt-4 border-b border-slate-200">
            {data.map((item, idx) => {
              const heightPct = Math.round((item.value / maxValue) * 100);
              return (
                <div key={idx} className="flex-1 flex flex-col items-center gap-1 group relative h-full justify-end">
                  {/* Tooltip on hover */}
                  <div className="opacity-0 group-hover:opacity-100 transition-opacity absolute -top-8 bg-slate-900 text-white text-[10px] font-bold px-2 py-0.5 rounded-md whitespace-nowrap z-10 pointer-events-none">
                    {item.formattedValue || item.value.toLocaleString()}
                  </div>

                  <div
                    className={`w-full max-w-[32px] rounded-t-lg transition-all ${
                      item.color || 'bg-emerald-600 group-hover:bg-emerald-500'
                    }`}
                    style={{ height: `${Math.max(heightPct, 6)}%` }}
                  />
                  <span className="text-[10px] font-bold text-slate-400 truncate w-full text-center">
                    {item.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {chartType === 'pie' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center pt-2">
          {/* Visual distribution list */}
          <div className="space-y-2">
            {data.map((item, idx) => (
              <div key={idx} className="flex items-center justify-between text-xs font-semibold">
                <div className="flex items-center gap-2">
                  <div className={`w-3 h-3 rounded-full ${item.color || 'bg-emerald-600'}`} />
                  <span className="text-slate-700">{item.label}</span>
                </div>
                <span className="font-bold text-slate-900">
                  {item.formattedValue || `${item.value}%`}
                </span>
              </div>
            ))}
          </div>

          {/* Combined stacked progress bar as pie breakdown alternative */}
          <div className="space-y-2">
            <div className="text-[11px] font-bold text-slate-500">Distribution Share</div>
            <div className="h-4 w-full bg-slate-100 rounded-full overflow-hidden flex">
              {data.map((item, idx) => {
                const total = data.reduce((acc, curr) => acc + curr.value, 0);
                const sharePct = (item.value / total) * 100;
                return (
                  <div
                    key={idx}
                    className={`h-full ${item.color || 'bg-emerald-600'}`}
                    style={{ width: `${sharePct}%` }}
                    title={`${item.label}: ${Math.round(sharePct)}%`}
                  />
                );
              })}
            </div>
            <p className="text-[10px] text-slate-400">
              Proportional revenue share by category segment.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
