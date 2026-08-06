import React from 'react';
import { ShoppingBag, Receipt, ArrowRight } from 'lucide-react';

interface PaymentSummaryProps {
  subtotal: number;
  discount: number;
  tax?: number;
  grandTotal: number;
  amountPaid: number;
  changeDue: number;
  className?: string;
}

export function PaymentSummary({
  subtotal,
  discount,
  tax = 0,
  grandTotal,
  amountPaid,
  changeDue,
  className = '',
}: PaymentSummaryProps) {
  return (
    <div className={`bg-slate-900 text-white rounded-2xl p-4 sm:p-5 space-y-3.5 shadow-md ${className}`}>
      <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
        <span className="text-xs font-extrabold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
          <Receipt className="w-4 h-4 text-emerald-400" />
          Order Financial Breakdown
        </span>
        <span className="text-[10px] bg-slate-800 text-slate-300 font-mono px-2 py-0.5 rounded">
          Mercibon POS
        </span>
      </div>

      <div className="space-y-2 text-xs font-semibold">
        <div className="flex justify-between text-slate-300">
          <span>Item Subtotal:</span>
          <span className="font-mono text-white">₦{subtotal.toLocaleString()}</span>
        </div>

        {discount > 0 && (
          <div className="flex justify-between text-amber-400">
            <span>Discount Applied:</span>
            <span className="font-mono">- ₦{discount.toLocaleString()}</span>
          </div>
        )}

        <div className="flex justify-between text-slate-400">
          <span>VAT / Consumption Tax (0.0%):</span>
          <span className="font-mono text-slate-400">₦{tax.toLocaleString()}</span>
        </div>

        <div className="pt-2 border-t border-slate-800 flex justify-between items-baseline">
          <span className="text-sm font-black text-white uppercase tracking-tight">Grand Total:</span>
          <span className="text-2xl font-black text-emerald-400 font-mono">
            ₦{grandTotal.toLocaleString()}
          </span>
        </div>
      </div>

      {amountPaid > 0 && (
        <div className="pt-2 border-t border-slate-800/80 grid grid-cols-2 gap-2 text-xs">
          <div className="bg-slate-800/70 p-2 rounded-xl border border-slate-700">
            <span className="text-[10px] text-slate-400 block font-medium">Tendered Amount</span>
            <span className="font-bold text-white font-mono">₦{amountPaid.toLocaleString()}</span>
          </div>

          <div className="bg-slate-800/70 p-2 rounded-xl border border-slate-700 text-right">
            <span className="text-[10px] text-slate-400 block font-medium">
              {changeDue >= 0 ? 'Change Due' : 'Balance Debt'}
            </span>
            <span
              className={`font-black font-mono ${
                changeDue >= 0 ? 'text-emerald-400' : 'text-amber-400'
              }`}
            >
              ₦{Math.abs(changeDue).toLocaleString()}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
