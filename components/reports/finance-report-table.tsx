'use client';

import React from 'react';
import { FinanceReportItem } from '@/lib/mock-reports-data';
import { Receipt, DollarSign, Wallet, Building2, TrendingUp } from 'lucide-react';

interface FinanceReportTableProps {
  financials: FinanceReportItem[];
}

export function FinanceReportTable({ financials }: FinanceReportTableProps) {
  const totalSales = financials.reduce((acc, curr) => acc + curr.salesRevenue, 0);
  const totalCogs = financials.reduce((acc, curr) => acc + curr.cogs, 0);
  const totalOpex = financials.reduce((acc, curr) => acc + curr.operatingExpenses, 0);
  const totalNet = financials.reduce((acc, curr) => acc + curr.netProfit, 0);

  return (
    <div className="space-y-3">
      <div className="overflow-x-auto border border-slate-200 rounded-2xl bg-white shadow-xs">
        <table className="w-full text-xs text-left">
          <thead className="bg-slate-50 text-slate-500 font-bold uppercase tracking-wider text-[10px] border-b border-slate-200">
            <tr>
              <th className="p-3.5">Accounting Period</th>
              <th className="p-3.5 text-right">Sales Revenue (₦)</th>
              <th className="p-3.5 text-right">Cost of Goods Sold (COGS)</th>
              <th className="p-3.5 text-right">Gross Operating Profit</th>
              <th className="p-3.5 text-right">OPEX Expenses</th>
              <th className="p-3.5 text-right">Net Profit (₦)</th>
              <th className="p-3.5 text-right">Cash-in-Hand</th>
              <th className="p-3.5 text-right">Bank Balances</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 font-medium text-slate-800">
            {financials.map((row) => {
              const grossOperating = row.salesRevenue - row.cogs;
              return (
                <tr key={row.month} className="hover:bg-slate-50/80 transition-colors">
                  <td className="p-3.5 font-extrabold text-slate-900">{row.month}</td>
                  <td className="p-3.5 text-right font-bold text-slate-900">₦{row.salesRevenue.toLocaleString()}</td>
                  <td className="p-3.5 text-right text-rose-600 font-semibold">₦{row.cogs.toLocaleString()}</td>
                  <td className="p-3.5 text-right font-bold text-emerald-700">₦{grossOperating.toLocaleString()}</td>
                  <td className="p-3.5 text-right text-amber-600 font-semibold">₦{row.operatingExpenses.toLocaleString()}</td>
                  <td className="p-3.5 text-right font-black text-emerald-600">₦{row.netProfit.toLocaleString()}</td>
                  <td className="p-3.5 text-right font-semibold text-slate-700">₦{row.cashInHand.toLocaleString()}</td>
                  <td className="p-3.5 text-right font-bold text-slate-900">₦{row.bankBalance.toLocaleString()}</td>
                </tr>
              );
            })}
          </tbody>
          <tfoot className="bg-slate-50 font-bold text-slate-900 border-t border-slate-200">
            <tr>
              <td className="p-3.5 uppercase text-[10px] tracking-wider font-extrabold text-slate-500">
                YTD Financial Summary:
              </td>
              <td className="p-3.5 text-right text-xs font-black text-slate-900">₦{totalSales.toLocaleString()}</td>
              <td className="p-3.5 text-right text-xs font-black text-rose-600">₦{totalCogs.toLocaleString()}</td>
              <td className="p-3.5 text-right text-xs font-black text-emerald-700">₦{(totalSales - totalCogs).toLocaleString()}</td>
              <td className="p-3.5 text-right text-xs font-black text-amber-600">₦{totalOpex.toLocaleString()}</td>
              <td className="p-3.5 text-right text-sm font-black text-emerald-600">₦{totalNet.toLocaleString()}</td>
              <td colSpan={2} />
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
}
