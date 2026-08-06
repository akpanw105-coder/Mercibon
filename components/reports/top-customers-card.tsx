'use client';

import React from 'react';
import { mockCustomerReports } from '@/lib/mock-reports-data';
import { Users, Crown, CreditCard } from 'lucide-react';

export function TopCustomersCard() {
  const sortedCustomers = [...mockCustomerReports].sort((a, b) => b.totalSpent - a.totalSpent);

  return (
    <div className="p-4 sm:p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-4">
      <div className="flex items-center justify-between border-b border-slate-100 pb-3">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-xl bg-purple-600 text-white shadow-xs">
            <Crown size={18} />
          </div>
          <div>
            <h3 className="text-sm font-extrabold text-slate-900">Top Spending Customers</h3>
            <p className="text-xs text-slate-500 font-medium">Ranked by total purchase value MTD</p>
          </div>
        </div>
        <span className="text-xs font-bold text-purple-600">VIP Accounts</span>
      </div>

      <div className="space-y-2.5">
        {sortedCustomers.map((cust) => (
          <div
            key={cust.id}
            className="p-3 rounded-xl bg-slate-50/70 border border-slate-200/60 flex items-center justify-between gap-3 hover:bg-slate-100/80 transition-colors"
          >
            <div className="flex items-center gap-3">
              <span className="w-6 h-6 rounded-full bg-purple-100 text-purple-800 text-xs font-black flex items-center justify-center shrink-0">
                #{cust.spendingRank}
              </span>
              <div>
                <h4 className="text-xs font-bold text-slate-900 line-clamp-1">{cust.customerName}</h4>
                <div className="flex items-center gap-2 text-[10px] text-slate-500 font-medium">
                  <span className="font-semibold text-purple-700">{cust.type}</span>
                  <span>•</span>
                  <span>{cust.totalPurchases} Orders</span>
                </div>
              </div>
            </div>

            <div className="text-right shrink-0">
              <div className="text-xs font-black text-slate-900">
                ₦{cust.totalSpent.toLocaleString()}
              </div>
              <div className="text-[10px] font-medium text-slate-500">
                {cust.creditBalance > 0 ? (
                  <span className="text-amber-600 font-bold">
                    Debt: ₦{cust.creditBalance.toLocaleString()}
                  </span>
                ) : (
                  <span className="text-emerald-600 font-bold">Clear Balance</span>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
