import React from 'react';
import { Truck, CheckCircle2 } from 'lucide-react';
import type {
  ReorderRecommendationView,
  ReorderUrgencyLevel,
} from '@/lib/inventory-intelligence';

function urgencyBadgeClass(urgency: ReorderUrgencyLevel): string {
  switch (urgency) {
    case 'critical':
      return 'bg-rose-100 text-rose-800 border-rose-300';
    case 'high':
      return 'bg-amber-100 text-amber-800 border-amber-300';
    case 'medium':
      return 'bg-blue-100 text-blue-800 border-blue-300';
    default:
      return 'bg-slate-100 text-slate-700 border-slate-300';
  }
}

function urgencyLabel(urgency: ReorderUrgencyLevel): string {
  switch (urgency) {
    case 'critical':
      return 'Critical';
    case 'high':
      return 'High';
    case 'medium':
      return 'Medium';
    default:
      return 'Low';
  }
}

interface ReorderIntelligenceProps {
  recommendations: ReorderRecommendationView[];
}

/** Ranked restock suggestions with quantities, urgency and rationale. */
export function ReorderIntelligence({ recommendations }: ReorderIntelligenceProps) {
  return (
    <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/80 shadow-sm space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
        <div className="flex items-center gap-2">
          <Truck className="w-5 h-5 text-emerald-600" />
          <div>
            <h2 className="text-sm font-bold text-slate-900 tracking-tight">
              Reorder Intelligence
            </h2>
            <p className="text-[11px] text-slate-500">
              Recommended purchase quantities based on reorder levels and recent outflow
            </p>
          </div>
        </div>
        <span className="text-xs font-semibold text-slate-600 bg-slate-100 px-3 py-1 rounded-xl self-start sm:self-auto">
          {recommendations.length} Recommendations
        </span>
      </div>

      {recommendations.length === 0 ? (
        <div className="flex flex-col items-center gap-2 py-8 text-center">
          <CheckCircle2 className="w-8 h-8 text-emerald-300" />
          <p className="text-sm font-bold text-slate-800">All Products Are Above Reorder Level</p>
          <p className="text-xs text-slate-500 max-w-sm">
            No products currently need restocking based on the configured thresholds.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto -mx-4 sm:mx-0">
          <table className="w-full text-left text-xs text-slate-700 min-w-[820px]">
            <thead className="bg-slate-50 text-[10px] font-bold uppercase tracking-wider text-slate-400 border-b border-slate-200/80">
              <tr>
                <th className="py-2.5 px-3">Urgency</th>
                <th className="py-2.5 px-3">Product & SKU</th>
                <th className="py-2.5 px-3 text-right">Current</th>
                <th className="py-2.5 px-3 text-right">Reorder Lvl</th>
                <th className="py-2.5 px-3 text-right">Daily Out</th>
                <th className="py-2.5 px-3 text-right">Cover</th>
                <th className="py-2.5 px-3 text-right">Order Qty</th>
                <th className="py-2.5 px-3">Rationale</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {recommendations.map((rec) => (
                <tr key={rec.productId} className="hover:bg-slate-50/80 transition-colors">
                  <td className="py-3 px-3">
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${urgencyBadgeClass(
                        rec.urgency,
                      )}`}
                    >
                      {urgencyLabel(rec.urgency)}
                    </span>
                  </td>
                  <td className="py-3 px-3">
                    <p className="font-bold text-slate-900">{rec.productName}</p>
                    <span className="text-[10px] text-slate-400 font-mono">{rec.sku}</span>
                  </td>
                  <td className="py-3 px-3 text-right font-bold">
                    {rec.currentStock} {rec.baseUnit}
                  </td>
                  <td className="py-3 px-3 text-right">{rec.reorderLevel}</td>
                  <td className="py-3 px-3 text-right">{rec.avgDailyOut.toFixed(1)}</td>
                  <td className="py-3 px-3 text-right">
                    {rec.daysOfCover === null ? '∞' : `${Math.round(rec.daysOfCover)}d`}
                  </td>
                  <td className="py-3 px-3 text-right">
                    <span className="font-black text-sm text-emerald-700">
                      {rec.recommendedQuantity}
                    </span>
                  </td>
                  <td className="py-3 px-3 max-w-xs">
                    <p className="text-slate-500 leading-snug">{rec.reason}</p>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
