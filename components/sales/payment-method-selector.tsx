'use client';

import React from 'react';
import { Banknote, CreditCard, ArrowUpRight, Layers, FileText } from 'lucide-react';

export type PaymentMethod =
  | 'Cash'
  | 'Bank Transfer'
  | 'POS Card'
  | 'Mixed Payment'
  | 'Store Credit';

interface PaymentMethodSelectorProps {
  selectedMethod: PaymentMethod;
  onSelectMethod: (method: PaymentMethod) => void;
}

export function PaymentMethodSelector({
  selectedMethod,
  onSelectMethod,
}: PaymentMethodSelectorProps) {
  const methods: { id: PaymentMethod; label: string; icon: string }[] = [
    { id: 'Cash', label: 'Cash Payment', icon: '💵' },
    { id: 'Bank Transfer', label: 'Bank Transfer', icon: '🏛️' },
    { id: 'POS Card', label: 'POS Terminal Card', icon: '💳' },
    { id: 'Mixed Payment', label: 'Mixed Payment', icon: '🔀' },
    { id: 'Store Credit', label: 'Store Credit Sale', icon: '📝' },
  ];

  return (
    <div className="space-y-2">
      <label className="text-xs font-bold text-slate-800 uppercase tracking-wider block">
        Payment Method <span className="text-rose-500">*</span>
      </label>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
        {methods.map((m) => {
          const isSelected = selectedMethod === m.id;
          return (
            <button
              key={m.id}
              type="button"
              onClick={() => onSelectMethod(m.id)}
              className={`p-2.5 rounded-xl border text-left text-xs font-bold transition-all flex items-center gap-2 ${
                isSelected
                  ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm ring-2 ring-emerald-300'
                  : 'bg-white hover:bg-slate-50 text-slate-800 border-slate-200'
              }`}
            >
              <span className="text-base">{m.icon}</span>
              <span className="truncate">{m.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
