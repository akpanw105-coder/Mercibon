'use client';

import React from 'react';
import { SupplierReportItem } from '@/lib/mock-reports-data';
import { Truck, MapPin, Award } from 'lucide-react';

interface SupplierReportTableProps {
  suppliers: SupplierReportItem[];
}

export function SupplierReportTable({ suppliers }: SupplierReportTableProps) {
  const totalPurchaseVolume = suppliers.reduce((acc, curr) => acc + curr.totalPurchaseAmount, 0);
  const totalPayables = suppliers.reduce((acc, curr) => acc + curr.outstandingBalance, 0);

  return (
    <div className="space-y-3">
      <div className="overflow-x-auto border border-slate-200 rounded-2xl bg-white shadow-xs">
        <table className="w-full text-xs text-left">
          <thead className="bg-slate-50 text-slate-500 font-bold uppercase tracking-wider text-[10px] border-b border-slate-200">
            <tr>
              <th className="p-3.5">Supplier Name</th>
              <th className="p-3.5">Contact Representative</th>
              <th className="p-3.5">Depot City</th>
              <th className="p-3.5 text-center">Total Orders</th>
              <th className="p-3.5 text-right">Purchase Volume (₦)</th>
              <th className="p-3.5 text-right">Payables Balance (₦)</th>
              <th className="p-3.5 text-center">Delivery Score</th>
              <th className="p-3.5 text-center">Rating</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 font-medium text-slate-800">
            {suppliers.map((sup) => (
              <tr key={sup.id} className="hover:bg-slate-50/80 transition-colors">
                <td className="p-3.5 font-extrabold text-slate-900">{sup.supplierName}</td>
                <td className="p-3.5 text-slate-600 font-semibold">{sup.contactPerson} ({sup.phone})</td>
                <td className="p-3.5 text-slate-500">{sup.city}</td>
                <td className="p-3.5 text-center font-bold text-slate-900">{sup.totalOrders} POs</td>
                <td className="p-3.5 text-right font-black text-slate-900">
                  ₦{sup.totalPurchaseAmount.toLocaleString()}
                </td>
                <td className="p-3.5 text-right font-bold text-amber-600">
                  ₦{sup.outstandingBalance.toLocaleString()}
                </td>
                <td className="p-3.5 text-center">
                  <span className="font-extrabold text-emerald-700">{sup.deliveryPerformance}%</span>
                </td>
                <td className="p-3.5 text-center">
                  <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-extrabold text-[10px]">
                    {sup.rating}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot className="bg-slate-50 font-bold text-slate-900 border-t border-slate-200">
            <tr>
              <td colSpan={4} className="p-3.5 text-right uppercase text-[10px] tracking-wider font-extrabold text-slate-500">
                Total Supplier Portfolio:
              </td>
              <td className="p-3.5 text-right text-sm font-black text-slate-900">
                ₦{totalPurchaseVolume.toLocaleString()}
              </td>
              <td className="p-3.5 text-right text-sm font-black text-amber-600">
                ₦{totalPayables.toLocaleString()}
              </td>
              <td colSpan={2} />
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
}
