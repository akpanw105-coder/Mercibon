import React from 'react';
import Link from 'next/link';
import type { SupplierListItem } from '@/lib/suppliers-view';
import { SupplierStatusBadge } from './supplier-status-badge';
import { Eye, Phone, Mail, Truck } from 'lucide-react';

interface SupplierTableProps {
  suppliers: SupplierListItem[];
}

export function SupplierTable({ suppliers }: SupplierTableProps) {
  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs text-slate-700 min-w-[900px]">
          <thead className="bg-slate-50 text-[10px] font-bold uppercase tracking-wider text-slate-400 border-b border-slate-200/80">
            <tr>
              <th className="py-3.5 px-4">Company & Contact Person</th>
              <th className="py-3.5 px-4">Phone & Email</th>
              <th className="py-3.5 px-4">Categories Supplied</th>
              <th className="py-3.5 px-4">Payment Terms</th>
              <th className="py-3.5 px-4 text-right">Total Purchased</th>
              <th className="py-3.5 px-4 text-right">Payable Balance</th>
              <th className="py-3.5 px-4 text-center">Status</th>
              <th className="py-3.5 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {suppliers.map((s) => (
              <tr key={s.id} className="hover:bg-slate-50/80 transition-colors">
                <td className="py-3.5 px-4">
                  <Link
                    href={`/suppliers/${s.id}`}
                    className="font-extrabold text-slate-900 hover:text-emerald-700 transition-colors block"
                  >
                    {s.companyName}
                  </Link>
                  <span className="text-[10px] text-slate-500 font-medium block">
                    Contact: {s.contactPerson}
                  </span>
                </td>

                <td className="py-3.5 px-4 space-y-0.5">
                  <p className="font-semibold text-slate-800 flex items-center gap-1">
                    <Phone className="w-3 h-3 text-slate-400" />
                    {s.phone}
                  </p>
                  <p className="text-[10px] text-slate-400 flex items-center gap-1">
                    <Mail className="w-3 h-3 text-slate-400" />
                    {s.email}
                  </p>
                </td>

                <td className="py-3.5 px-4">
                  <div className="flex flex-wrap gap-1 max-w-xs">
                    {s.categoriesSupplied.map((cat, i) => (
                      <span
                        key={i}
                        className="text-[9px] font-extrabold text-slate-600 bg-slate-100 px-2 py-0.5 rounded-full border border-slate-200"
                      >
                        {cat}
                      </span>
                    ))}
                  </div>
                </td>

                <td className="py-3.5 px-4 font-semibold text-slate-700">{s.paymentTerms}</td>

                <td className="py-3.5 px-4 text-right font-extrabold text-slate-900 font-mono">
                  ₦{s.totalPurchasedValue.toLocaleString()}
                </td>

                <td className="py-3.5 px-4 text-right font-black font-mono">
                  <span
                    className={s.outstandingPayable > 0 ? 'text-rose-700' : 'text-emerald-700'}
                  >
                    ₦{s.outstandingPayable.toLocaleString()}
                  </span>
                </td>

                <td className="py-3.5 px-4 text-center">
                  <SupplierStatusBadge status={s.status} />
                </td>

                <td className="py-3.5 px-4 text-right">
                  <Link
                    href={`/suppliers/${s.id}`}
                    className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-emerald-600 text-white text-xs font-bold transition-all inline-flex items-center gap-1 shadow-2xs"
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
