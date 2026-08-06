import React from 'react';
import { PackageCheck, AlertCircle, ShoppingCart } from 'lucide-react';
import { CommodityItem } from '@/lib/mock-dashboard-data';

interface CommodityCardsProps {
  items: CommodityItem[];
}

export function CommodityCards({ items }: CommodityCardsProps) {
  return (
    <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/80 shadow-sm space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
        <div>
          <div className="flex items-center gap-2">
            <PackageCheck className="w-5 h-5 text-emerald-600" />
            <h2 className="text-sm font-bold text-slate-900 tracking-tight">
              Core Commodities Breakdown (Depot Overview)
            </h2>
          </div>
          <p className="text-[11px] text-slate-500">
            Real-time stock quantities and valuation for Mercibon main trade goods in Calabar
          </p>
        </div>

        <span className="text-xs font-semibold text-slate-600 bg-slate-100 px-3 py-1 rounded-xl self-start sm:self-auto">
          7 Primary Staples
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        {items.map((item) => (
          <div
            key={item.id}
            className={`rounded-xl p-4 border transition-all hover:shadow-md flex flex-col justify-between space-y-3 ${
              item.stockStatus === 'Out of Stock'
                ? 'bg-rose-50/40 border-rose-200/90'
                : item.stockStatus === 'Low Stock'
                ? 'bg-amber-50/40 border-amber-200/90'
                : 'bg-slate-50/50 border-slate-200/80 hover:border-emerald-300'
            }`}
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  {item.category}
                </span>
                <h3 className="text-sm font-extrabold text-slate-900 tracking-tight leading-snug">
                  {item.name}
                </h3>
              </div>
              <span
                className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${item.badgeColor}`}
              >
                {item.stockStatus}
              </span>
            </div>

            <div>
              <div className="flex items-baseline gap-1.5">
                <span className="text-xl font-black text-slate-900">{item.availableQuantity}</span>
                <span className="text-xs font-semibold text-slate-600">{item.unit}</span>
              </div>
              {item.baseUnitsDetail && (
                <p className="text-[11px] text-slate-500 font-medium mt-0.5">
                  {item.baseUnitsDetail}
                </p>
              )}
            </div>

            <div className="pt-2 border-t border-slate-200/60 flex items-center justify-between text-xs">
              <div>
                <span className="text-[10px] text-slate-400 font-medium block">Est. Market Value</span>
                <span className="font-bold text-slate-900">
                  ₦{item.estimatedValue.toLocaleString()}
                </span>
              </div>

              <button
                type="button"
                onClick={() => alert(`Initiated order/reorder action for ${item.name}`)}
                className="p-1.5 rounded-lg bg-white border border-slate-200 hover:bg-emerald-50 hover:border-emerald-300 hover:text-emerald-700 text-slate-600 transition-colors"
                title={`Manage stock for ${item.name}`}
              >
                <ShoppingCart className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
