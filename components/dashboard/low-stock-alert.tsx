import React from 'react';
import { AlertTriangle, ArrowRight, Truck } from 'lucide-react';
import { LowStockAlertItem } from '@/lib/mock-dashboard-data';

interface LowStockAlertProps {
  alerts: LowStockAlertItem[];
}

export function LowStockAlertWidget({ alerts }: LowStockAlertProps) {
  return (
    <div className="bg-amber-50/60 rounded-2xl p-4 sm:p-5 border border-amber-200/90 shadow-sm space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-amber-200/80 pb-3">
        <div>
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-amber-600" />
            <h2 className="text-sm font-bold text-slate-900 tracking-tight">
              Low Stock & Restock Alert Center
            </h2>
          </div>
          <p className="text-[11px] text-amber-900/80">
            Products falling below minimum threshold needing purchase orders
          </p>
        </div>

        <button
          type="button"
          onClick={() => alert('Generating Purchase Orders for all low stock items...')}
          className="px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white rounded-xl text-xs font-bold transition-colors shadow-xs flex items-center gap-1.5 self-start sm:self-auto"
        >
          <Truck className="w-3.5 h-3.5" />
          <span>Batch Generate Purchase Orders</span>
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {alerts.map((item) => (
          <div
            key={item.id}
            className={`bg-white rounded-xl p-3.5 border transition-all flex flex-col justify-between space-y-2.5 ${
              item.urgency === 'Critical'
                ? 'border-rose-300 shadow-rose-900/5'
                : 'border-amber-200 shadow-amber-900/5'
            }`}
          >
            <div className="flex items-start justify-between gap-2">
              <h3 className="text-xs font-bold text-slate-900 leading-snug">{item.name}</h3>
              <span
                className={`text-[9px] font-extrabold uppercase px-2 py-0.5 rounded-full ${
                  item.urgency === 'Critical'
                    ? 'bg-rose-100 text-rose-800'
                    : item.urgency === 'High'
                    ? 'bg-amber-100 text-amber-800'
                    : 'bg-yellow-100 text-yellow-800'
                }`}
              >
                {item.urgency}
              </span>
            </div>

            <div className="space-y-1">
              <div className="flex items-baseline justify-between text-xs">
                <span className="text-slate-500">Current Stock:</span>
                <span className="font-extrabold text-slate-900">
                  {item.currentStock} {item.unit}
                </span>
              </div>

              <div className="flex items-baseline justify-between text-[11px]">
                <span className="text-slate-400">Reorder Level:</span>
                <span className="font-semibold text-slate-600">
                  {item.reorderLevel} {item.unit}
                </span>
              </div>
            </div>

            <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px]">
              <span className="text-slate-500 truncate max-w-[130px]">Supplier: {item.supplier}</span>
              <button
                type="button"
                onClick={() => alert(`Creating Purchase Order for ${item.name}`)}
                className="font-bold text-amber-700 hover:text-amber-900 flex items-center gap-0.5"
              >
                Reorder <ArrowRight className="w-3 h-3" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
