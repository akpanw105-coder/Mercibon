'use client';

import React from 'react';
import { UserCheck, ShieldAlert, Phone } from 'lucide-react';

export interface Customer {
  id: string;
  name: string;
  type: 'Walk-in' | 'Wholesale' | 'Credit Customer';
  phone: string;
  creditLimit?: number;
  outstandingBalance?: number;
}

interface CustomerSelectorProps {
  customers: Customer[];
  selectedCustomer: Customer;
  onSelectCustomer: (customer: Customer) => void;
}

export function CustomerSelector({
  customers,
  selectedCustomer,
  onSelectCustomer,
}: CustomerSelectorProps) {
  const isCreditCustomer = selectedCustomer.type === 'Credit Customer';

  return (
    <div className="space-y-2 bg-slate-50 p-3 rounded-xl border border-slate-200/80">
      <div className="flex items-center justify-between text-xs">
        <label className="font-bold text-slate-800 flex items-center gap-1.5">
          <UserCheck className="w-3.5 h-3.5 text-emerald-600" />
          <span>Customer & Account</span>
        </label>
        <span className="text-[10px] font-bold text-slate-400 uppercase">
          {selectedCustomer.type}
        </span>
      </div>

      <select
        value={selectedCustomer.id}
        onChange={(e) => {
          const found = customers.find((c) => c.id === e.target.value);
          if (found) onSelectCustomer(found);
        }}
        className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
      >
        {customers.map((c) => (
          <option key={c.id} value={c.id}>
            {c.name} ({c.type}) {c.phone !== 'N/A' ? `- ${c.phone}` : ''}
          </option>
        ))}
      </select>

      {/* Customer details banner */}
      {selectedCustomer.id !== 'c-0' && (
        <div className="p-2.5 bg-white rounded-lg border border-slate-200 text-xs space-y-1">
          <div className="flex justify-between items-center text-[11px]">
            <span className="text-slate-500 flex items-center gap-1">
              <Phone className="w-3 h-3 text-slate-400" />
              {selectedCustomer.phone}
            </span>
            <span className="font-bold text-emerald-800 bg-emerald-50 px-2 py-0.2 rounded text-[10px]">
              {selectedCustomer.type} Account
            </span>
          </div>

          {selectedCustomer.creditLimit !== undefined && (
            <div className="pt-1 border-t border-slate-100 flex items-center justify-between text-[11px]">
              <span className="text-slate-500">Credit Limit:</span>
              <span className="font-extrabold text-slate-800">
                ₦{selectedCustomer.creditLimit.toLocaleString()}
              </span>
            </div>
          )}

          {selectedCustomer.outstandingBalance !== undefined && selectedCustomer.outstandingBalance > 0 && (
            <div className="flex items-center justify-between text-[11px] text-amber-800 font-bold bg-amber-50 p-1 rounded">
              <span className="flex items-center gap-1">
                <ShieldAlert className="w-3.5 h-3.5 text-amber-600" />
                Outstanding Debt:
              </span>
              <span>₦{selectedCustomer.outstandingBalance.toLocaleString()}</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
