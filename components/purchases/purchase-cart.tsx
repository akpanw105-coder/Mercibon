'use client';

import React from 'react';
import { CreditCard, Truck, MapPin, Calculator, ShieldCheck, ShoppingCart } from 'lucide-react';

interface PurchaseCartSummaryProps {
  subtotal: number;
  freightCharge: number;
  onFreightChange: (val: number) => void;
  taxAmount: number;
  onTaxChange: (val: number) => void;
  amountPaid: number;
  onAmountPaidChange: (val: number) => void;
  paymentTerms: string;
  onPaymentTermsChange: (val: string) => void;
  warehouseLocation: string;
  onWarehouseChange: (val: string) => void;
  onSubmit: () => void;
  isSubmitting?: boolean;
}

export function PurchaseCartSummary({
  subtotal,
  freightCharge,
  onFreightChange,
  taxAmount,
  onTaxChange,
  amountPaid,
  onAmountPaidChange,
  paymentTerms,
  onPaymentTermsChange,
  warehouseLocation,
  onWarehouseChange,
  onSubmit,
  isSubmitting = false,
}: PurchaseCartSummaryProps) {
  const totalAmount = subtotal + freightCharge + taxAmount;
  const outstandingBalance = Math.max(0, totalAmount - amountPaid);

  return (
    <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-sm space-y-5 sticky top-6">
      <div className="flex items-center gap-2 pb-3 border-b border-slate-100 text-slate-900 font-bold text-base">
        <ShoppingCart size={18} className="text-emerald-600" />
        <span>Order Financial Summary</span>
      </div>

      {/* Inputs */}
      <div className="space-y-3.5 text-xs">
        {/* Payment Terms */}
        <div className="space-y-1">
          <label className="block font-semibold text-slate-700 flex items-center gap-1.5">
            <CreditCard size={13} className="text-slate-400" /> Payment Terms
          </label>
          <select
            value={paymentTerms}
            onChange={(e) => onPaymentTermsChange(e.target.value)}
            className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600"
          >
            <option value="Cash on Delivery">Cash on Delivery (COD)</option>
            <option value="14 Days Net">14 Days Net Credit</option>
            <option value="30 Days Net">30 Days Net Credit</option>
            <option value="Advance Deposit">100% Advance Deposit</option>
          </select>
        </div>

        {/* Warehouse Location */}
        <div className="space-y-1">
          <label className="block font-semibold text-slate-700 flex items-center gap-1.5">
            <MapPin size={13} className="text-slate-400" /> Receiving Warehouse / Store
          </label>
          <select
            value={warehouseLocation}
            onChange={(e) => onWarehouseChange(e.target.value)}
            className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600"
          >
            <option value="Calabar Central Depot - Store 1">Calabar Central Depot - Store 1</option>
            <option value="Calabar Central Depot - Store 2">Calabar Central Depot - Store 2</option>
            <option value="Calabar Provision Store - Annex A">Calabar Provision Store - Annex A</option>
            <option value="Aba Branch Distribution Hub">Aba Branch Distribution Hub</option>
          </select>
        </div>

        {/* Freight Charge Input */}
        <div className="space-y-1">
          <label className="block font-semibold text-slate-700 flex items-center gap-1.5">
            <Truck size={13} className="text-slate-400" /> Freight / Transport Cost (₦)
          </label>
          <input
            type="number"
            min={0}
            step={5000}
            value={freightCharge}
            onChange={(e) => onFreightChange(parseFloat(e.target.value) || 0)}
            className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600"
          />
        </div>

        {/* Deposit / Advance Paid Input */}
        <div className="space-y-1">
          <label className="block font-semibold text-slate-700 flex items-center gap-1.5">
            <CreditCard size={13} className="text-slate-400" /> Initial Payment / Deposit (₦)
          </label>
          <input
            type="number"
            min={0}
            step={50000}
            value={amountPaid}
            onChange={(e) => onAmountPaidChange(parseFloat(e.target.value) || 0)}
            className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600"
          />
        </div>
      </div>

      {/* Price Calculations */}
      <div className="pt-3 border-t border-slate-100 space-y-2 text-xs">
        <div className="flex justify-between text-slate-600">
          <span>Items Subtotal:</span>
          <span className="font-semibold text-slate-900">₦{subtotal.toLocaleString()}</span>
        </div>
        <div className="flex justify-between text-slate-600">
          <span>Freight & Transport:</span>
          <span className="font-semibold text-slate-900">₦{freightCharge.toLocaleString()}</span>
        </div>
        {taxAmount > 0 && (
          <div className="flex justify-between text-slate-600">
            <span>Taxes & Duties:</span>
            <span className="font-semibold text-slate-900">₦{taxAmount.toLocaleString()}</span>
          </div>
        )}
        <div className="flex justify-between text-sm font-extrabold text-slate-900 pt-2 border-t border-slate-200">
          <span>Total PO Amount:</span>
          <span className="text-emerald-700">₦{totalAmount.toLocaleString()}</span>
        </div>
        <div className="flex justify-between text-xs text-rose-600 pt-1 font-semibold">
          <span>Outstanding Balance:</span>
          <span>₦{outstandingBalance.toLocaleString()}</span>
        </div>
      </div>

      {/* Submit button */}
      <button
        type="button"
        onClick={onSubmit}
        disabled={isSubmitting || subtotal <= 0}
        className="w-full py-3 px-4 rounded-xl font-bold text-sm bg-emerald-600 hover:bg-emerald-700 active:scale-[0.99] text-white shadow-md disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2"
      >
        <ShieldCheck size={18} />
        <span>{isSubmitting ? 'Generating Purchase Order...' : 'Submit Purchase Order'}</span>
      </button>

      <div className="text-[10px] text-center text-slate-400">
        Mercibon Ventures • Purchase Order Ledger Protocol
      </div>
    </div>
  );
}
