import React from 'react';
import Link from 'next/link';
import type { CustomerListItem } from './customer-view';
import { CustomerStatusBadge } from './customer-status-badge';
import { Phone, Mail, MapPin, ShoppingBag, Eye, Calendar, CreditCard } from 'lucide-react';

interface CustomerCardProps {
  customer: CustomerListItem;
}

export function CustomerCard({ customer }: CustomerCardProps) {
  return (
    <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/80 shadow-xs hover:shadow-md transition-all flex flex-col justify-between space-y-4 group">
      {/* Card Top */}
      <div className="space-y-3">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-emerald-100 text-emerald-900 font-black flex items-center justify-center text-base shrink-0 border border-emerald-200 group-hover:bg-emerald-600 group-hover:text-white transition-colors">
              {customer.name.substring(0, 2).toUpperCase()}
            </div>
            <div>
              <h3 className="text-sm font-black text-slate-900 leading-snug group-hover:text-emerald-700 transition-colors">
                {customer.name}
              </h3>
              {customer.businessName && (
                <p className="text-xs font-semibold text-slate-500 line-clamp-1">
                  {customer.businessName}
                </p>
              )}
            </div>
          </div>
          <CustomerStatusBadge status={customer.status} />
        </div>

        {/* Contact Info */}
        <div className="space-y-1 text-xs text-slate-600 bg-slate-50 p-3 rounded-xl border border-slate-100">
          <p className="flex items-center gap-2 truncate font-medium">
            <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span>{customer.phone}</span>
          </p>
          <p className="flex items-center gap-2 truncate font-medium">
            <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span>{customer.email}</span>
          </p>
          <p className="flex items-center gap-2 truncate text-slate-500 text-[11px]">
            <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span className="truncate">{customer.address}</span>
          </p>
        </div>

        {/* Financial Metrics Mini Grid */}
        <div className="grid grid-cols-2 gap-2 text-xs">
          <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100">
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">
              Total Spent
            </span>
            <span className="font-mono font-extrabold text-slate-900">
              ₦{customer.totalSpentAmount.toLocaleString()}
            </span>
          </div>

          <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100">
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">
              Debt Balance
            </span>
            <span
              className={`font-mono font-extrabold ${
                customer.outstandingBalance > 0 ? 'text-amber-700' : 'text-slate-900'
              }`}
            >
              ₦{customer.outstandingBalance.toLocaleString()}
            </span>
          </div>
        </div>
      </div>

      {/* Card Footer Actions */}
      <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
        <div className="flex items-center gap-1.5 text-slate-400 font-medium">
          <Calendar className="w-3.5 h-3.5" />
          <span className="text-[11px]">Last: {customer.lastPurchaseDate}</span>
        </div>

        <Link
          href={`/customers/${customer.id}`}
          className="px-3.5 py-1.5 bg-emerald-50 hover:bg-emerald-600 text-emerald-800 hover:text-white rounded-xl font-bold transition-all flex items-center gap-1.5 border border-emerald-200 hover:border-emerald-600"
        >
          <Eye className="w-3.5 h-3.5" />
          <span>View Profile</span>
        </Link>
      </div>
    </div>
  );
}
