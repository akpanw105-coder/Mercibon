'use client';

import React from 'react';
import { PurchaseReportItem } from '@/lib/mock-reports-data';
import { ShoppingBag, Truck, FileCheck } from 'lucide-react';

interface PurchaseReportTableProps {
  purchases: PurchaseReportItem[];
}

export function PurchaseReportTable({ purchases }: PurchaseReportTableProps) {
  const totalCost = purchases.reduce((acc, curr) => acc + curr.totalCost, 0);

  return (
    <div className="space-y-3">
      <div className="overflow-x-auto border border-slate-200 rounded-2xl bg-white shadow-xs">
        <table className="w-full text-xs text-left">
          <thead className="bg-slate-50 text-slate-500 font-bold uppercase tracking-wider text-[10px] border-b border-slate-200">
            <tr>
              <th className="p-3.5">PO Number</th>
              <th className="p-3.5">GRN Ledger No</th>
              <th className="p-3.5">Order Date</th>
              <th className="p-3.5">Supplier Name</th>
              <th className="p-3.5 text-center">Items Ordered</th>
              <th className="p-3.5 text-right">Total Procurement Cost (₦)</th>
              <th className="p-3.5 text-center">Payment Status</th>
              <th className="p-3.5 text-center">Intake Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 font-medium text-slate-800">
            {purchases.map((pur) => (
              <tr key={pur.id} className="hover:bg-slate-50/80 transition-colors">
                <td className="p-3.5 font-extrabold text-slate-900">{pur.poNumber}</td>
                <td className="p-3.5 text-slate-500 font-mono text-[11px]">{pur.grnNumber || '— (Pending)'}</td>
                <td className="p-3.5 text-slate-600 font-semibold">{pur.date}</td>
                <td className="p-3.5 font-bold text-slate-900">{pur.supplierName}</td>
                <td className="p-3.5 text-center font-bold text-slate-900">{pur.itemsOrdered} units</td>
                <td className="p-3.5 text-right font-black text-slate-900">
                  ₦{pur.totalCost.toLocaleString()}
                </td>
                <td className="p-3.5 text-center">
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                      pur.paymentStatus === 'Paid'
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {pur.paymentStatus}
                  </span>
                </td>
                <td className="p-3.5 text-center">
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                      pur.deliveryStatus === 'Received'
                        ? 'bg-blue-100 text-blue-800'
                        : 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    {pur.deliveryStatus}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot className="bg-slate-50 font-bold text-slate-900 border-t border-slate-200">
            <tr>
              <td colSpan={5} className="p-3.5 text-right uppercase text-[10px] tracking-wider font-extrabold text-slate-500">
                Total Purchase Procurement Cost:
              </td>
              <td className="p-3.5 text-right text-sm font-black text-slate-900">
                ₦{totalCost.toLocaleString()}
              </td>
              <td colSpan={2} />
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
}
