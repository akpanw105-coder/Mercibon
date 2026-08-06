import React from 'react';
import Link from 'next/link';
import type { SupplierListItem } from '@/lib/suppliers-view';
import { SupplierStatusBadge } from './supplier-status-badge';
import { Truck, Phone, Mail, MapPin, Eye, Calendar, CreditCard, Package } from 'lucide-react';

interface SupplierCardProps {
  supplier: SupplierListItem;
}

export function SupplierCard({ supplier }: SupplierCardProps) {
  return (
    <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/80 shadow-xs hover:shadow-md transition-all flex flex-col justify-between space-y-4 group">
      {/* Top Header */}
      <div className="space-y-3">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-slate-900 text-emerald-400 font-black flex items-center justify-center text-base shrink-0 group-hover:bg-emerald-600 group-hover:text-white transition-colors">
              {supplier.companyName.substring(0, 2).toUpperCase()}
            </div>
            <div>
              <h3 className="text-sm font-black text-slate-900 leading-snug group-hover:text-emerald-700 transition-colors line-clamp-1">
                {supplier.companyName}
              </h3>
              <p className="text-xs font-semibold text-slate-500 line-clamp-1">
                Contact: {supplier.contactPerson}
              </p>
            </div>
          </div>
          <SupplierStatusBadge status={supplier.status} />
        </div>

        {/* Contact info box */}
        <div className="space-y-1 text-xs text-slate-600 bg-slate-50 p-3 rounded-xl border border-slate-100">
          <p className="flex items-center gap-2 truncate font-medium">
            <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span>{supplier.phone}</span>
          </p>
          <p className="flex items-center gap-2 truncate font-medium">
            <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span>{supplier.email}</span>
          </p>
          <p className="flex items-center gap-2 truncate text-slate-500 text-[11px]">
            <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span className="truncate">{supplier.address}</span>
          </p>
        </div>

        {/* Categories Pills */}
        <div className="flex flex-wrap gap-1">
          {supplier.categoriesSupplied.map((cat, i) => (
            <span
              key={i}
              className="text-[10px] font-extrabold text-slate-600 bg-slate-100 px-2 py-0.5 rounded-md border border-slate-200"
            >
              {cat}
            </span>
          ))}
        </div>

        {/* Financial Metrics */}
        <div className="grid grid-cols-2 gap-2 text-xs">
          <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100">
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">
              Purchased Value
            </span>
            <span className="font-mono font-extrabold text-slate-900">
              ₦{(supplier.totalPurchasedValue / 1000000).toFixed(1)}M
            </span>
          </div>

          <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100">
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">
              Payable Balance
            </span>
            <span
              className={`font-mono font-extrabold ${
                supplier.outstandingPayable > 0 ? 'text-rose-700' : 'text-emerald-700'
              }`}
            >
              ₦{supplier.outstandingPayable.toLocaleString()}
            </span>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
        <span className="text-[11px] font-semibold text-slate-500 bg-slate-100 px-2.5 py-1 rounded-full border border-slate-200">
          {supplier.paymentTerms}
        </span>

        <Link
          href={`/suppliers/${supplier.id}`}
          className="px-3.5 py-1.5 bg-slate-900 hover:bg-emerald-600 text-white rounded-xl font-bold transition-all flex items-center gap-1.5 shadow-xs"
        >
          <Eye className="w-3.5 h-3.5" />
          <span>Supplier Details</span>
        </Link>
      </div>
    </div>
  );
}
