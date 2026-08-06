'use client';

import React, { useState } from 'react';
import type { SupplierListItem } from '@/lib/suppliers-view';
import { Building2, Phone, Mail, MapPin, CreditCard, Clock, CheckCircle2 } from 'lucide-react';

interface SupplierSelectorProps {
  suppliers: SupplierListItem[];
  selectedSupplierId: string;
  onSelectSupplier: (supplier: SupplierListItem) => void;
}

export function SupplierSelector({ suppliers, selectedSupplierId, onSelectSupplier }: SupplierSelectorProps) {
  const selectedSupplier = suppliers.find((s) => s.id === selectedSupplierId) || suppliers[0];

  return (
    <div className="space-y-3">
      <label className="block text-xs font-bold uppercase tracking-wider text-slate-600">
        Select Supplier <span className="text-rose-500">*</span>
      </label>

      <div className="relative">
        <select
          value={selectedSupplierId}
          onChange={(e) => {
            const found = suppliers.find((s) => s.id === e.target.value);
            if (found) onSelectSupplier(found);
          }}
          className="w-full px-4 py-2.5 text-xs sm:text-sm bg-white border border-slate-300 rounded-xl font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 transition-all shadow-sm"
        >
          {suppliers.map((supplier) => (
            <option key={supplier.id} value={supplier.id}>
              {supplier.companyName} ({supplier.contactPerson} - {supplier.paymentTerms})
            </option>
          ))}
        </select>
      </div>

      {selectedSupplier && (
        <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700 space-y-2">
          <div className="flex items-center justify-between font-bold text-slate-900">
            <span className="flex items-center gap-1.5 text-emerald-800">
              <Building2 size={15} className="text-emerald-600" /> {selectedSupplier.companyName}
            </span>
            <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold">
              {selectedSupplier.status}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] text-slate-600">
            <div className="flex items-center gap-1.5">
              <Phone size={13} className="text-slate-400" />
              <span>{selectedSupplier.phone}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <CreditCard size={13} className="text-slate-400" />
              <span>Terms: <strong className="text-slate-900">{selectedSupplier.paymentTerms}</strong></span>
            </div>
            <div className="flex items-center gap-1.5 sm:col-span-2">
              <MapPin size={13} className="text-slate-400 shrink-0" />
              <span className="truncate">{selectedSupplier.address}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
