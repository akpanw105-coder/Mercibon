'use client';

import React from 'react';
import { QuantitySelector } from './quantity-selector';
import { Trash2, Layers } from 'lucide-react';

export interface CartItemType {
  cartId: string;
  productId: string;
  productName: string;
  sku: string;
  category: string;
  selectedUnit: string;
  unitPrice: number;
  quantity: number;
  discount: number;
  lineTotal: number;
}

interface CartItemProps {
  item: CartItemType;
  onUpdateQuantity: (cartId: string, qty: number) => void;
  onUpdateDiscount: (cartId: string, discount: number) => void;
  onRemove: (cartId: string) => void;
}

export function CartItem({
  item,
  onUpdateQuantity,
  onUpdateDiscount,
  onRemove,
}: CartItemProps) {
  return (
    <div className="bg-white rounded-xl p-3 border border-slate-200/80 shadow-xs space-y-2 hover:border-slate-300 transition-colors">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h4 className="text-xs font-black text-slate-900 leading-tight">
            {item.productName}
          </h4>
          <div className="flex items-center gap-1.5 mt-0.5">
            <span className="text-[10px] font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200 inline-flex items-center gap-1">
              <Layers className="w-2.5 h-2.5 text-emerald-600" />
              {item.selectedUnit}
            </span>
            <span className="text-[10px] text-slate-400 font-mono">
              @ ₦{item.unitPrice.toLocaleString()}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onRemove(item.cartId)}
          className="p-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
          title="Remove item"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Controls row */}
      <div className="flex items-center justify-between pt-1 border-t border-slate-100">
        <QuantitySelector
          quantity={item.quantity}
          onChange={(newQty) => onUpdateQuantity(item.cartId, newQty)}
          size="sm"
        />

        <div className="text-right">
          <span className="text-[9px] text-slate-400 block font-semibold">Subtotal</span>
          <span className="text-xs font-black text-slate-900">
            ₦{item.lineTotal.toLocaleString()}
          </span>
        </div>
      </div>
    </div>
  );
}
