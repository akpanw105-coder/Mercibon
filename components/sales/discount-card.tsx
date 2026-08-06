'use client';

import React from 'react';
import { Tag, Percent, DollarSign } from 'lucide-react';

interface DiscountCardProps {
  discountAmount: number;
  onDiscountChange: (amount: number) => void;
  subtotal: number;
}

export function DiscountCard({
  discountAmount,
  onDiscountChange,
  subtotal,
}: DiscountCardProps) {
  const applyPresetPercent = (pct: number) => {
    const calculated = Math.round((subtotal * pct) / 100);
    onDiscountChange(calculated);
  };

  return (
    <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/80 space-y-2">
      <div className="flex items-center justify-between text-xs font-bold text-slate-800">
        <span className="flex items-center gap-1.5">
          <Tag className="w-3.5 h-3.5 text-amber-600" />
          <span>Apply Order Discount</span>
        </span>
        {discountAmount > 0 && (
          <button
            type="button"
            onClick={() => onDiscountChange(0)}
            className="text-[10px] text-rose-600 hover:underline font-semibold"
          >
            Clear Discount
          </button>
        )}
      </div>

      <div className="flex items-center gap-2">
        <div className="relative flex-1">
          <span className="text-xs text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 font-bold">₦</span>
          <input
            type="number"
            min={0}
            max={subtotal}
            value={discountAmount || ''}
            onChange={(e) => onDiscountChange(Math.max(0, parseInt(e.target.value) || 0))}
            placeholder="0"
            className="w-full pl-7 pr-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-black text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>

        {/* Quick presets */}
        <div className="flex items-center gap-1 text-[11px] font-bold">
          <button
            type="button"
            onClick={() => applyPresetPercent(2)}
            className="px-2 py-1.5 bg-white hover:bg-amber-50 text-slate-700 hover:text-amber-900 border border-slate-200 rounded-lg transition-colors"
          >
            2%
          </button>
          <button
            type="button"
            onClick={() => applyPresetPercent(5)}
            className="px-2 py-1.5 bg-white hover:bg-amber-50 text-slate-700 hover:text-amber-900 border border-slate-200 rounded-lg transition-colors"
          >
            5%
          </button>
          <button
            type="button"
            onClick={() => applyPresetPercent(10)}
            className="px-2 py-1.5 bg-white hover:bg-amber-50 text-slate-700 hover:text-amber-900 border border-slate-200 rounded-lg transition-colors"
          >
            10%
          </button>
        </div>
      </div>
    </div>
  );
}
