'use client';

import React from 'react';
import { CustomerReportItem } from '@/lib/mock-reports-data';
import { Users, Phone, Crown } from 'lucide-react';

interface CustomerReportTableProps {
  customers: CustomerReportItem[];
}

export function CustomerReportTable({ customers }: CustomerReportTableProps) {
  const totalSpent = customers.reduce((acc, curr) => acc + curr.totalSpent, 0);
  const totalCredit = customers.reduce((acc, curr) => acc + curr.creditBalance, 0);

  return (
    <div className="space-y-3">
      <div className="overflow-x-auto border border-slate-200 rounded-2xl bg-white shadow-xs">
        <table className="w-full text-xs text-left">
          <thead className="bg-slate-50 text-slate-500 font-bold uppercase tracking-wider text-[10px] border-b border-slate-200">
            <tr>
              <th className="p-3.5 text-center">Rank</th>
              <th className="p-3.5">Customer Name</th>
              <th className="p-3.5">Phone Contact</th>
              <th className="p-3.5">Account Type</th>
              <th className="p-3.5 text-center">Total Purchases</th>
              <th className="p-3.5 text-right">Total Spent (₦)</th>
              <th className="p-3.5 text-right">Outstanding Credit (₦)</th>
              <th className="p-3.5 text-center">Last Active Date</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 font-medium text-slate-800">
            {customers.map((cust) => (
              <tr key={cust.id} className="hover:bg-slate-50/80 transition-colors">
                <td className="p-3.5 text-center">
                  <span className="w-5 h-5 rounded-full bg-slate-900 text-white font-black text-[10px] inline-flex items-center justify-center">
                    #{cust.spendingRank}
                  </span>
                </td>
                <td className="p-3.5 font-extrabold text-slate-900">{cust.customerName}</td>
                <td className="p-3.5 text-slate-500 font-mono text-[11px]">{cust.phone}</td>
                <td className="p-3.5">
                  <span className="px-2 py-0.5 rounded-md bg-purple-50 text-purple-700 font-extrabold text-[10px] border border-purple-200">
                    {cust.type}
                  </span>
                </td>
                <td className="p-3.5 text-center font-bold text-slate-900">{cust.totalPurchases}</td>
                <td className="p-3.5 text-right font-black text-slate-900">
                  ₦{cust.totalSpent.toLocaleString()}
                </td>
                <td className="p-3.5 text-right font-bold">
                  {cust.creditBalance > 0 ? (
                    <span className="text-amber-600">₦{cust.creditBalance.toLocaleString()}</span>
                  ) : (
                    <span className="text-emerald-600 font-extrabold">₦0 (Clear)</span>
                  )}
                </td>
                <td className="p-3.5 text-center text-slate-500 font-medium">{cust.lastPurchaseDate}</td>
              </tr>
            ))}
          </tbody>
          <tfoot className="bg-slate-50 font-bold text-slate-900 border-t border-slate-200">
            <tr>
              <td colSpan={5} className="p-3.5 text-right uppercase text-[10px] tracking-wider font-extrabold text-slate-500">
                Summary Totals:
              </td>
              <td className="p-3.5 text-right text-sm font-black text-slate-900">
                ₦{totalSpent.toLocaleString()}
              </td>
              <td className="p-3.5 text-right text-sm font-black text-amber-600">
                ₦{totalCredit.toLocaleString()}
              </td>
              <td />
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
}
