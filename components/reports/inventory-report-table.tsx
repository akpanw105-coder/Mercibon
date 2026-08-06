'use client';

import React from 'react';
import { InventoryReportItem } from '@/lib/mock-reports-data';
import { Boxes, AlertTriangle, CheckCircle2, XCircle } from 'lucide-react';

interface InventoryReportTableProps {
  items: InventoryReportItem[];
}

export function InventoryReportTable({ items }: InventoryReportTableProps) {
  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'In Stock':
        return 'bg-emerald-100 text-emerald-800';
      case 'Low Stock':
        return 'bg-amber-100 text-amber-800';
      case 'Out of Stock':
        return 'bg-rose-100 text-rose-800';
      default:
        return 'bg-slate-100 text-slate-800';
    }
  };

  const totalValuation = items.reduce((acc, curr) => acc + curr.totalValuation, 0);

  return (
    <div className="space-y-3">
      <div className="overflow-x-auto border border-slate-200 rounded-2xl bg-white shadow-xs">
        <table className="w-full text-xs text-left">
          <thead className="bg-slate-50 text-slate-500 font-bold uppercase tracking-wider text-[10px] border-b border-slate-200">
            <tr>
              <th className="p-3.5">SKU</th>
              <th className="p-3.5">Product Description</th>
              <th className="p-3.5">Category</th>
              <th className="p-3.5">Trade Unit</th>
              <th className="p-3.5 text-right">Unit Cost</th>
              <th className="p-3.5 text-right">Selling Price</th>
              <th className="p-3.5 text-center">In Hand</th>
              <th className="p-3.5 text-right">Total Valuation (₦)</th>
              <th className="p-3.5 text-center">Turnover Rate</th>
              <th className="p-3.5 text-center">Stock Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 font-medium text-slate-800">
            {items.map((item) => (
              <tr key={item.id} className="hover:bg-slate-50/80 transition-colors">
                <td className="p-3.5 font-mono text-[11px] font-bold text-slate-600">{item.sku}</td>
                <td className="p-3.5 font-extrabold text-slate-900">{item.productName}</td>
                <td className="p-3.5 text-slate-500">{item.category}</td>
                <td className="p-3.5 font-semibold text-slate-700">{item.tradeUnit}</td>
                <td className="p-3.5 text-right text-slate-600">₦{item.unitCostPrice.toLocaleString()}</td>
                <td className="p-3.5 text-right font-bold text-slate-900">₦{item.unitSellingPrice.toLocaleString()}</td>
                <td className="p-3.5 text-center font-black">
                  <span className={item.stockInHand <= item.reorderLevel ? 'text-amber-600' : 'text-slate-900'}>
                    {item.stockInHand}
                  </span>
                </td>
                <td className="p-3.5 text-right font-black text-slate-900">
                  ₦{item.totalValuation.toLocaleString()}
                </td>
                <td className="p-3.5 text-center text-[11px] font-semibold text-slate-600">
                  {item.turnoverRate}
                </td>
                <td className="p-3.5 text-center">
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${getStatusBadge(
                      item.status
                    )}`}
                  >
                    {item.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot className="bg-slate-50 font-bold text-slate-900 border-t border-slate-200">
            <tr>
              <td colSpan={7} className="p-3.5 text-right uppercase text-[10px] tracking-wider font-extrabold text-slate-500">
                Total Inventory Asset Valuation:
              </td>
              <td className="p-3.5 text-right text-sm font-black text-emerald-700">
                ₦{totalValuation.toLocaleString()}
              </td>
              <td colSpan={2} />
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
}
