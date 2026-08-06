import React from 'react';
import Link from 'next/link';
import type { CustomerListItem } from './customer-view';
import { CustomerStatusBadge } from './customer-status-badge';
import { Eye, Phone, Mail, CreditCard, ShoppingBag } from 'lucide-react';

interface CustomerTableProps {
  customers: CustomerListItem[];
}

export function CustomerTable({ customers }: CustomerTableProps) {
  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs text-slate-700 min-w-[900px]">
          <thead className="bg-slate-50 text-[10px] font-bold uppercase tracking-wider text-slate-400 border-b border-slate-200/80">
            <tr>
              <th className="py-3.5 px-4">Customer Name & Business</th>
              <th className="py-3.5 px-4">Contact Info</th>
              <th className="py-3.5 px-4">Account Type</th>
              <th className="py-3.5 px-4 text-center">Purchases</th>
              <th className="py-3.5 px-4 text-right">Total Spent</th>
              <th className="py-3.5 px-4 text-right">Debt Balance</th>
              <th className="py-3.5 px-4 text-center">Status</th>
              <th className="py-3.5 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {customers.map((c) => (
              <tr key={c.id} className="hover:bg-slate-50/80 transition-colors">
                <td className="py-3.5 px-4">
                  <Link
                    href={`/customers/${c.id}`}
                    className="font-extrabold text-slate-900 hover:text-emerald-700 transition-colors"
                  >
                    {c.name}
                  </Link>
                  {c.businessName && (
                    <span className="text-[10px] text-slate-500 block font-medium">
                      {c.businessName}
                    </span>
                  )}
                </td>

                <td className="py-3.5 px-4 space-y-0.5">
                  <p className="font-semibold text-slate-800 flex items-center gap-1">
                    <Phone className="w-3 h-3 text-slate-400" />
                    {c.phone}
                  </p>
                  <p className="text-[10px] text-slate-400 flex items-center gap-1">
                    <Mail className="w-3 h-3 text-slate-400" />
                    {c.email}
                  </p>
                </td>

                <td className="py-3.5 px-4">
                  <span className="text-[10px] font-bold text-slate-700 bg-slate-100 px-2.5 py-1 rounded-full border border-slate-200">
                    {c.customerType}
                  </span>
                </td>

                <td className="py-3.5 px-4 text-center">
                  <span className="font-extrabold text-slate-900">{c.totalPurchasesCount}</span>
                  <span className="text-[10px] text-slate-400 block">Orders</span>
                </td>

                <td className="py-3.5 px-4 text-right font-extrabold text-slate-900 font-mono">
                  ₦{c.totalSpentAmount.toLocaleString()}
                </td>

                <td className="py-3.5 px-4 text-right font-black font-mono">
                  <span
                    className={c.outstandingBalance > 0 ? 'text-amber-700' : 'text-slate-400'}
                  >
                    ₦{c.outstandingBalance.toLocaleString()}
                  </span>
                  {c.creditLimit > 0 && (
                    <span className="text-[9px] text-slate-400 block">
                      Limit: ₦{(c.creditLimit / 1000).toFixed(0)}k
                    </span>
                  )}
                </td>

                <td className="py-3.5 px-4 text-center">
                  <CustomerStatusBadge status={c.status} />
                </td>

                <td className="py-3.5 px-4 text-right">
                  <Link
                    href={`/customers/${c.id}`}
                    className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-emerald-600 hover:text-white text-slate-800 text-xs font-bold transition-all inline-flex items-center gap-1 shadow-2xs"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>View Profile</span>
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
