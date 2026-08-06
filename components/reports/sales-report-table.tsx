'use client';

import React from 'react';
import { SalesReportItem } from '@/lib/mock-reports-data';
import { Receipt, CreditCard, Banknote, Store, ArrowUpRight } from 'lucide-react';

interface SalesReportTableProps {
  sales: SalesReportItem[];
}

export function SalesReportTable({ sales }: SalesReportTableProps) {
  const getMethodBadge = (method: string) => {
    switch (method) {
      case 'Cash':
        return 'bg-emerald-100 text-emerald-800';
      case 'Bank Transfer':
        return 'bg-blue-100 text-blue-800';
      case 'POS Card':
        return 'bg-purple-100 text-purple-800';
      case 'Store Credit':
        return 'bg-amber-100 text-amber-800';
      default:
        return 'bg-slate-100 text-slate-800';
    }
  };

  const totalAmount = sales.reduce((acc, curr) => acc + curr.totalAmount, 0);

  return (
    <div className="space-y-3">
      <div className="overflow-x-auto border border-slate-200 rounded-2xl bg-white shadow-xs">
        <table className="w-full text-xs text-left">
          <thead className="bg-slate-50 text-slate-500 font-bold uppercase tracking-wider text-[10px] border-b border-slate-200">
            <tr>
              <th className="p-3.5">Invoice / Receipt</th>
              <th className="p-3.5">Date & Time</th>
              <th className="p-3.5">Customer Name</th>
              <th className="p-3.5">Type</th>
              <th className="p-3.5 text-center">Items</th>
              <th className="p-3.5">Payment Method</th>
              <th className="p-3.5">Cashier</th>
              <th className="p-3.5 text-right">Amount (₦)</th>
              <th className="p-3.5 text-center">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 font-medium text-slate-800">
            {sales.map((item) => (
              <tr key={item.id} className="hover:bg-slate-50/80 transition-colors">
                <td className="p-3.5 font-extrabold text-slate-900">{item.invoiceNo}</td>
                <td className="p-3.5 text-slate-500">{item.date}</td>
                <td className="p-3.5 font-bold text-slate-900">{item.customerName}</td>
                <td className="p-3.5">
                  <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 font-semibold text-[10px]">
                    {item.customerType}
                  </span>
                </td>
                <td className="p-3.5 text-center font-bold">{item.itemsCount}</td>
                <td className="p-3.5">
                  <span
                    className={`px-2 py-0.5 rounded-md font-bold text-[10px] ${getMethodBadge(
                      item.paymentMethod
                    )}`}
                  >
                    {item.paymentMethod}
                  </span>
                </td>
                <td className="p-3.5 text-slate-600">{item.cashier}</td>
                <td className="p-3.5 text-right font-black text-slate-900">
                  ₦{item.totalAmount.toLocaleString()}
                </td>
                <td className="p-3.5 text-center">
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                      item.status === 'Completed'
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-amber-100 text-amber-800'
                    }`}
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
                Filtered Total Revenue:
              </td>
              <td className="p-3.5 text-right text-sm font-black text-emerald-700">
                ₦{totalAmount.toLocaleString()}
              </td>
              <td />
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
}
