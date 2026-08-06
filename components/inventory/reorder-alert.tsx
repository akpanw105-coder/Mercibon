import React, { useState } from 'react';
import { AlertTriangle, Truck, CheckCircle2, X } from 'lucide-react';
import type { ProductListItem } from './product-view';

interface ReorderAlertProps {
  products: ProductListItem[];
  onReorderClick?: (productName: string) => void;
}

export function ReorderAlert({ products, onReorderClick }: ReorderAlertProps) {
  const [notice, setNotice] = useState('');
  const lowOrOut = products.filter(
    (p) => p.stockStatus === 'Low Stock' || p.stockStatus === 'Critical' || p.stockStatus === 'Out of Stock'
  );

  if (lowOrOut.length === 0) return null;

  return (
    <div className="bg-amber-50/70 rounded-2xl p-4 border border-amber-200/90 shadow-sm space-y-3">
      {notice && (
        <div className="flex items-center justify-between gap-2 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl px-3 py-2 text-xs font-bold">
          <span className="flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            {notice}
          </span>
          <button
            type="button"
            onClick={() => setNotice('')}
            className="p-1 text-emerald-400 hover:text-emerald-700 shrink-0"
            title="Dismiss"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-amber-200/70 pb-2.5">
        <div className="flex items-center gap-2">
          <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0" />
          <div>
            <h3 className="text-sm font-bold text-slate-900 tracking-tight">
              Restock Warning: {lowOrOut.length} Items Require Reorder
            </h3>
            <p className="text-[11px] text-amber-900/80">
              Low inventory level alerts for Calabar wholesale depot
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() =>
            setNotice(`Restock purchase order draft generated for ${lowOrOut.length} low-stock items.`)
          }
          className="px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white rounded-xl text-xs font-bold transition-colors shadow-xs flex items-center gap-1.5 self-start sm:self-auto"
        >
          <Truck className="w-3.5 h-3.5" />
          <span>Restock All Low Items</span>
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
        {lowOrOut.map((p) => (
          <div
            key={p.id}
            className="bg-white p-3 rounded-xl border border-amber-200 flex items-center justify-between text-xs"
          >
            <div>
              <p className="font-bold text-slate-900 truncate max-w-[170px]">{p.name}</p>
              <span className="text-[10px] text-slate-500">
                Stock: <strong className="text-amber-800">{p.availableQuantity} {p.baseUnit}</strong> (Reorder: {p.reorderLevel})
              </span>
            </div>

            <button
              type="button"
              onClick={() => onReorderClick?.(p.name) || setNotice(`Initiated purchase order for ${p.name}.`)}
              className="text-[11px] font-bold text-amber-700 hover:text-amber-900 underline shrink-0"
            >
              Order Now
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
