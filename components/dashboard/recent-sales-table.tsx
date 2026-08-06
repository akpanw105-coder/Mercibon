import React from 'react';
import { ShoppingBag, ArrowUpRight, CheckCircle2, Clock, CreditCard } from 'lucide-react';
import { RecentSaleItem } from '@/lib/mock-dashboard-data';

interface RecentSalesTableProps {
  sales: RecentSaleItem[];
}

export function RecentSalesTable({ sales }: RecentSalesTableProps) {
  const getStatusBadge = (status: RecentSaleItem['status']) => {
    switch (status) {
      case 'Paid':
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-300">
            <CheckCircle2 className="w-3 h-3 text-emerald-600" />
            Paid
          </span>
        );
      case 'Partial':
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 border border-amber-300">
            <Clock className="w-3 h-3 text-amber-600" />
            Partial Deposit
          </span>
        );
      case 'Credit':
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-rose-100 text-rose-800 border border-rose-300">
            <CreditCard className="w-3 h-3 text-rose-600" />
            Store Credit
          </span>
        );
    }
  };

  return (
    <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/80 shadow-sm space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
        <div>
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-emerald-600" />
            <h2 className="text-sm font-bold text-slate-900 tracking-tight">Recent Sales Transactions</h2>
          </div>
          <p className="text-[11px] text-slate-500">Live feed of sales completed across retail & wholesale tills</p>
        </div>

        <button
          type="button"
          onClick={() => alert('Viewing full sales transactions ledger...')}
          className="text-xs font-bold text-emerald-700 hover:text-emerald-800 hover:underline flex items-center gap-1 self-start sm:self-auto"
        >
          View Full Ledger <ArrowUpRight className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="overflow-x-auto -mx-4 sm:mx-0">
        <table className="w-full text-left text-xs text-slate-700 min-w-[640px]">
          <thead className="bg-slate-50 text-[10px] font-bold uppercase tracking-wider text-slate-400 border-b border-slate-200/80">
            <tr>
              <th className="py-2.5 px-3">Invoice No.</th>
              <th className="py-2.5 px-3">Customer & Type</th>
              <th className="py-2.5 px-3">Items Sold</th>
              <th className="py-2.5 px-3 text-right">Total (₦)</th>
              <th className="py-2.5 px-3">Payment Method</th>
              <th className="py-2.5 px-3">Date / Time</th>
              <th className="py-2.5 px-3 text-center">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {sales.map((sale) => (
              <tr key={sale.id} className="hover:bg-slate-50/80 transition-colors">
                <td className="py-3 px-3 font-mono font-bold text-slate-900">{sale.invoiceNo}</td>
                <td className="py-3 px-3">
                  <p className="font-bold text-slate-900">{sale.customerName}</p>
                  <span className="text-[10px] text-slate-400 font-medium">{sale.customerType}</span>
                </td>
                <td className="py-3 px-3 max-w-xs">
                  <p className="truncate font-medium text-slate-700">{sale.itemsSummary}</p>
                  <span className="text-[10px] text-slate-400">{sale.itemCount} item lines</span>
                </td>
                <td className="py-3 px-3 text-right font-black text-slate-900 text-sm">
                  ₦{sale.totalAmount.toLocaleString()}
                </td>
                <td className="py-3 px-3">
                  <span className="bg-slate-100 text-slate-700 font-semibold px-2 py-0.5 rounded-md text-[11px]">
                    {sale.paymentMethod}
                  </span>
                </td>
                <td className="py-3 px-3 text-slate-500 text-[11px] whitespace-nowrap">{sale.dateTime}</td>
                <td className="py-3 px-3 text-center">{getStatusBadge(sale.status)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
