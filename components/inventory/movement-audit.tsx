import React from 'react';
import { BarChart3, ArrowDownCircle, ArrowUpCircle, RefreshCw, Inbox } from 'lucide-react';
import type { InventoryIntelligenceView } from '@/lib/inventory-intelligence';

interface MovementAuditProps {
  intelligence: InventoryIntelligenceView;
}

/** Movement statistics, type breakdown and the last 14 days of activity. */
export function MovementAudit({ intelligence }: MovementAuditProps) {
  const { movementStatistics, daily } = intelligence;
  const { totalMovements, totalIn, totalOut, netChange, byType } = movementStatistics;
  const maxDailyOut = Math.max(...daily.map((row) => row.totalOut), 0);

  return (
    <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/80 shadow-sm space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
        <div className="flex items-center gap-2">
          <BarChart3 className="w-5 h-5 text-slate-700" />
          <div>
            <h2 className="text-sm font-bold text-slate-900 tracking-tight">
              Movement & Turnover Audit
            </h2>
            <p className="text-[11px] text-slate-500">
              Ledger activity over the analysis window and per-type totals
            </p>
          </div>
        </div>
        <span className="text-xs font-semibold text-slate-600 bg-slate-100 px-3 py-1 rounded-xl self-start sm:self-auto">
          {totalMovements} Movements
        </span>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-slate-50 rounded-2xl p-4 flex items-center gap-3">
          <ArrowUpCircle className="w-8 h-8 text-emerald-600 shrink-0" />
          <div>
            <p className="text-lg font-black text-slate-900">{Math.round(totalIn).toLocaleString()}</p>
            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Total In</p>
          </div>
        </div>
        <div className="bg-slate-50 rounded-2xl p-4 flex items-center gap-3">
          <ArrowDownCircle className="w-8 h-8 text-rose-600 shrink-0" />
          <div>
            <p className="text-lg font-black text-slate-900">{Math.round(totalOut).toLocaleString()}</p>
            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Total Out</p>
          </div>
        </div>
        <div className="bg-slate-50 rounded-2xl p-4 flex items-center gap-3">
          <RefreshCw className="w-8 h-8 text-blue-600 shrink-0" />
          <div>
            <p className="text-lg font-black text-slate-900">{Math.round(netChange).toLocaleString()}</p>
            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Net Change</p>
          </div>
        </div>
        <div className="bg-slate-50 rounded-2xl p-4 flex items-center gap-3">
          <BarChart3 className="w-8 h-8 text-violet-600 shrink-0" />
          <div>
            <p className="text-lg font-black text-slate-900">
              {intelligence.turnover.overallTurnover.toFixed(2)}
            </p>
            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Turnover</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="space-y-2">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Breakdown by Movement Type
          </h3>
          {byType.length === 0 ? (
            <p className="text-xs text-slate-500 flex items-center gap-2 py-3">
              <Inbox className="w-3.5 h-3.5" /> No movements recorded yet.
            </p>
          ) : (
            byType.map((type) => (
              <div key={type.type} className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{
                      backgroundColor:
                        type.netChange >= 0
                          ? 'rgb(16 185 129)'
                          : 'rgb(244 63 94)',
                    }}
                  />
                  <span className="font-bold text-slate-700">{type.label}</span>
                  <span className="text-[10px] text-slate-400">({type.count})</span>
                </div>
                <div className="flex items-center gap-3 font-semibold text-slate-500">
                  <span className="text-emerald-700">+{Math.round(type.totalIn)}</span>
                  <span className="text-rose-700">−{Math.round(type.totalOut)}</span>
                  <span className="w-10 text-right text-slate-400">
                    {type.percentOfTotal.toFixed(0)}%
                  </span>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="space-y-2">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Daily Outflow — Last {daily.length} Days
          </h3>
          {daily.length === 0 ? (
            <p className="text-xs text-slate-500 flex items-center gap-2 py-3">
              <Inbox className="w-3.5 h-3.5" /> No daily activity to show.
            </p>
          ) : (
            <div className="space-y-1.5">
              {daily.map((row) => (
                <div key={row.dateKey} className="flex items-center gap-2 text-xs">
                  <span className="w-14 text-[10px] font-bold text-slate-500 text-right shrink-0">
                    {row.label}
                  </span>
                  <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full bg-rose-400"
                      style={{
                        width: maxDailyOut > 0 ? `${(row.totalOut / maxDailyOut) * 100}%` : '0%',
                      }}
                    />
                  </div>
                  <span className="w-10 text-right font-semibold text-slate-500 shrink-0">
                    {Math.round(row.totalOut)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
