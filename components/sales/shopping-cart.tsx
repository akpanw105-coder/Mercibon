'use client';

import React, { useState } from 'react';
import { CartItem } from './cart-item';
import type { CartItemType } from './cart-item';
import { CustomerSelector } from './customer-selector';
import type { Customer } from './customer-selector';
import { PaymentMethodSelector } from './payment-method-selector';
import type { PaymentMethod } from './payment-method-selector';
import { DiscountCard } from './discount-card';
import { PaymentSummary } from './payment-summary';
import { ShoppingCart as CartIcon, Trash2, CheckCircle } from 'lucide-react';

interface ShoppingCartProps {
  cart: CartItemType[];
  customers: Customer[];
  selectedCustomer: Customer;
  onSelectCustomer: (customer: Customer) => void;
  selectedPaymentMethod: PaymentMethod;
  onSelectPaymentMethod: (method: PaymentMethod) => void;
  discount: number;
  onDiscountChange: (discount: number) => void;
  notes: string;
  onNotesChange: (notes: string) => void;
  onUpdateQuantity: (cartId: string, qty: number) => void;
  onUpdateDiscount: (cartId: string, discount: number) => void;
  onRemoveItem: (cartId: string) => void;
  onClearCart: () => void;
  onCompleteSale: () => void;
}

export function ShoppingCart({
  cart,
  customers,
  selectedCustomer,
  onSelectCustomer,
  selectedPaymentMethod,
  onSelectPaymentMethod,
  discount,
  onDiscountChange,
  notes,
  onNotesChange,
  onUpdateQuantity,
  onUpdateDiscount,
  onRemoveItem,
  onClearCart,
  onCompleteSale,
}: ShoppingCartProps) {
  const subtotal = cart.reduce((acc, item) => acc + item.lineTotal, 0);
  const grandTotal = Math.max(0, subtotal - discount);
  const [tenderedAmount, setTenderedAmount] = useState<number>(grandTotal);

  const changeDue = (tenderedAmount || 0) - grandTotal;

  return (
    <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/80 shadow-sm space-y-4 flex flex-col justify-between h-full">
      {/* Top Header */}
      <div className="flex items-center justify-between border-b border-slate-100 pb-3">
        <div className="flex items-center gap-2">
          <CartIcon className="w-5 h-5 text-emerald-600" />
          <h2 className="text-sm font-extrabold text-slate-900 tracking-tight">
            Active POS Cart
          </h2>
          <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-300">
            {cart.length} Items
          </span>
        </div>

        {cart.length > 0 && (
          <button
            type="button"
            onClick={onClearCart}
            className="text-xs font-bold text-slate-400 hover:text-rose-600 flex items-center gap-1 transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Clear Cart</span>
          </button>
        )}
      </div>

      {/* Cart Items List */}
      {cart.length === 0 ? (
        <div className="py-12 text-center space-y-3 bg-slate-50/60 rounded-xl border border-dashed border-slate-200">
          <CartIcon className="w-10 h-10 text-slate-300 mx-auto" />
          <p className="text-xs font-bold text-slate-700">Your POS cart is empty</p>
          <p className="text-[11px] text-slate-400 max-w-xs mx-auto">
            Click on any product unit from the catalog on the left to add items to this checkout order.
          </p>
        </div>
      ) : (
        <div className="space-y-3 max-h-[380px] overflow-y-auto pr-1">
          {cart.map((item) => (
            <CartItem
              key={item.cartId}
              item={item}
              onUpdateQuantity={onUpdateQuantity}
              onUpdateDiscount={onUpdateDiscount}
              onRemove={onRemoveItem}
            />
          ))}
        </div>
      )}

      {/* Customer & Payment Setup */}
      {cart.length > 0 && (
        <div className="space-y-3 pt-2 border-t border-slate-100">
          <CustomerSelector
            customers={customers}
            selectedCustomer={selectedCustomer}
            onSelectCustomer={onSelectCustomer}
          />

          <DiscountCard
            discountAmount={discount}
            onDiscountChange={onDiscountChange}
            subtotal={subtotal}
          />

          <PaymentMethodSelector
            selectedMethod={selectedPaymentMethod}
            onSelectMethod={onSelectPaymentMethod}
          />

          {/* Tendered cash amount input */}
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div>
              <label className="font-bold text-slate-700 block mb-1">Tendered Cash (₦)</label>
              <input
                type="number"
                value={tenderedAmount || ''}
                onChange={(e) => setTenderedAmount(parseFloat(e.target.value) || 0)}
                placeholder={grandTotal.toString()}
                className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl font-mono font-bold text-slate-900"
              />
            </div>
            <div>
              <label className="font-bold text-slate-700 block mb-1">Order Notes / Ref</label>
              <input
                type="text"
                value={notes}
                onChange={(e) => onNotesChange(e.target.value)}
                placeholder="e.g. Paid via Moniepoint POS"
                className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900"
              />
            </div>
          </div>

          <PaymentSummary
            subtotal={subtotal}
            discount={discount}
            grandTotal={grandTotal}
            amountPaid={tenderedAmount || grandTotal}
            changeDue={(tenderedAmount || grandTotal) - grandTotal}
          />

          <button
            type="button"
            onClick={onCompleteSale}
            className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-black transition-all shadow-md hover:shadow-lg flex items-center justify-center gap-2 tracking-wide uppercase"
          >
            <CheckCircle className="w-4 h-4" />
            <span>Complete Sale & Print Receipt (₦{grandTotal.toLocaleString()})</span>
          </button>
        </div>
      )}
    </div>
  );
}
