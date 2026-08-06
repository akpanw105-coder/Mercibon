import React from 'react';
import { History, Inbox } from 'lucide-react';
import type { InventoryMovementView } from '@/lib/inventory-view';

interface StockMovementTableProps {
  movements: InventoryMovementView[];
}

function movementBadgeClass(type: InventoryMovementView['type']): string {
  switch (type) {
    case 'PURCHASE_INTAKE':
      return 'bg-blue-100 text-blue-800 border-blue-300';
    case 'SALE':
      return 'bg-emerald-100 text-emerald-800 border-emerald-300';
    case 'ADJUSTMENT':
      return 'bg-purple-100 text-purple-800 border-purple-300';
    case 'DAMAGE_WRITEOFF':
      return 'bg-rose-100 text-rose-800 border-rose-300';
    case 'RETURN':
      return 'bg-amber-100 text-amber-800 border-amber-300';
    default:
      return 'bg-slate-100 text-slate-700 border-slate-300';
  }
}

function sourceLabel(referenceType: string | null): string {
  switch ((referenceType ?? '').toLowerCase()) {
    case 'purchase':
      return 'Purchases';
    case 'sale':
      return 'Sales';
    case 'adjustment':
      return 'Inventory';
    case 'return':
      return 'Returns';
    default:
      return referenceType ?? 'System';
  }
}

export function StockMovementTable({ movements }: StockMovementTableProps) {
  return (
    <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/80 shadow-sm space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
        <div>
          <div className="flex items-center gap-2">
            <History className="w-5 h-5 text-slate-700" />
            <h2 className="text-sm font-bold text-slate-900 tracking-tight">
              Stock Movements Audit History
            </h2>
          </div>
          <p className="text-[11px] text-slate-500">
            Immutable log of all stock arrivals, sales, adjustments, returns and damages
          </p>
        </div>

        <span className="text-xs font-semibold text-slate-600 bg-slate-100 px-3 py-1 rounded-xl self-start sm:self-auto">
          {movements.length} Activity Logs
        </span>
      </div>

      <div className="overflow-x-auto -mx-4 sm:mx-0">
        <table className="w-full text-left text-xs text-slate-700 min-w-[700px]">
          <thead className="bg-slate-50 text-[10px] font-bold uppercase tracking-wider text-slate-400 border-b border-slate-200/80">
            <tr>
              <th className="py-2.5 px-3">Date & Time</th>
              <th className="py-2.5 px-3">Product Name & SKU</th>
              <th className="py-2.5 px-3">Type</th>
              <th className="py-2.5 px-3 text-right">Quantity</th>
              <th className="py-2.5 px-3">Reason / Reference</th>
              <th className="py-2.5 px-3">Performed By</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {movements.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-12 text-center">
                  <div className="flex flex-col items-center gap-2">
                    <Inbox className="w-8 h-8 text-slate-300" />
                    <p className="text-sm font-bold text-slate-800">No Stock Movements Yet</p>
                    <p className="text-xs text-slate-500 max-w-sm">
                      Stock arrivals, sales, adjustments, returns and damages will be recorded here
                      as inventory activity happens.
                    </p>
                  </div>
                </td>
              </tr>
            ) : (
              movements.map((item) => (
                <tr key={item.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="py-3 px-3 font-medium text-slate-500 whitespace-nowrap">
                    {item.dateLabel}
                  </td>
                  <td className="py-3 px-3">
                    <p className="font-bold text-slate-900">{item.productName}</p>
                    <span className="text-[10px] text-slate-400 font-mono">{item.sku}</span>
                  </td>
                  <td className="py-3 px-3">
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${movementBadgeClass(
                        item.type,
                      )}`}
                    >
                      {item.typeLabel}
                    </span>
                  </td>
                  <td className="py-3 px-3 text-right">
                    <span
                      className={`font-black text-sm ${
                        item.quantityDelta > 0 ? 'text-emerald-700' : 'text-rose-700'
                      }`}
                    >
                      {item.quantityDelta > 0 ? `+${item.quantityDelta}` : item.quantityDelta}{' '}
                      {item.baseUnit}
                    </span>
                  </td>
                  <td className="py-3 px-3 max-w-xs">
                    <p className="font-medium text-slate-800 truncate">{item.reason ?? '—'}</p>
                    <span className="text-[10px] text-slate-400 font-mono">
                      Ref: {item.referenceId ?? '—'}
                    </span>
                  </td>
                  <td className="py-3 px-3 text-slate-600 font-semibold">
                    {sourceLabel(item.referenceType)}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
