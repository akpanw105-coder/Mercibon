import React from 'react';
import Link from 'next/link';
import type { SaleListItemView } from '@/lib/sales-view';
import { PaymentStatusBadge } from './payment-status-badge';
import { SaleStatusBadge } from './sale-status-badge';
import { Eye, Printer, ShoppingBag } from 'lucide-react';

interface SalesTableProps {
  sales: SaleListItemView[];
  onViewReceipt?: (sale: SaleListItemView) => void;
}

export function SalesTable({ sales, onViewReceipt }: SalesTableProps) {
  if (sales.length === 0) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
        <div className="py-14 text-center space-y-2">
          <ShoppingBag className="w-10 h-10 text-slate-300 mx-auto" />
          <p className="text-xs font-bold text-slate-700">No sales transactions found</p>
          <p className="text-[11px] text-slate-400 max-w-xs mx-auto">
            No sales match the current criteria. Try adjusting the search or filter settings.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs text-slate-700 min-w-[850px]">
          <thead className="bg-slate-50 text-[10px] font-bold uppercase tracking-wider text-slate-400 border-b border-slate-200/80">
            <tr>
              <th className="py-3 px-4">Invoice & Date</th>
              <th className="py-3 px-4">Customer</th>
              <th className="py-3 px-4">Items Purchased</th>
              <th className="py-3 px-4">Cashier</th>
              <th className="py-3 px-4">Payment Method</th>
              <th className="py-3 px-4 text-right">Grand Total</th>
              <th className="py-3 px-4 text-center">Status</th>
              <th className="py-3 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {sales.map((sale) => (
              <tr key={sale.id} className="hover:bg-slate-50/80 transition-colors">
                <td className="py-3 px-4">
                  <Link
                    href={`/sales/${sale.id}`}
                    className="font-extrabold text-slate-900 hover:text-emerald-700 transition-colors font-mono"
                  >
                    {sale.invoiceNumber}
                  </Link>
                  <span className="text-[10px] text-slate-400 block">{sale.dateLabel}</span>
                </td>

                <td className="py-3 px-4">
                  <p className="font-bold text-slate-800">{sale.customerName}</p>
                  <span className="text-[10px] text-slate-400 font-medium">{sale.customerType}</span>
                </td>

                <td className="py-3 px-4 max-w-xs">
                  <p className="font-medium text-slate-800 truncate">
                    {sale.itemCount} line item(s) · {sale.units} unit(s)
                  </p>
                  <span className="text-[10px] text-slate-400">{sale.units} trade units sold</span>
                </td>

                <td className="py-3 px-4 text-slate-600 font-semibold">—</td>

                <td className="py-3 px-4">
                  <PaymentStatusBadge method={sale.paymentMethod} />
                </td>

                <td className="py-3 px-4 text-right font-black text-slate-900 text-sm">
                  ₦{sale.netAmount.toLocaleString()}
                </td>

                <td className="py-3 px-4 text-center">
                  <SaleStatusBadge status={sale.status} />
                </td>

                <td className="py-3 px-4 text-right whitespace-nowrap">
                  <div className="flex items-center justify-end gap-1.5">
                    <Link
                      href={`/sales/${sale.id}`}
                      className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors"
                      title="View Invoice Details"
                    >
                      <Eye className="w-3.5 h-3.5 text-slate-600" />
                    </Link>

                    <button
                      type="button"
                      onClick={() => onViewReceipt?.(sale)}
                      className="p-1.5 rounded-lg bg-slate-100 hover:bg-emerald-50 hover:text-emerald-700 text-slate-700 transition-colors"
                      title="Print / View Thermal Receipt"
                    >
                      <Printer className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
