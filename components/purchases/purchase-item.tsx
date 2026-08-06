'use client';

import React from 'react';
import { Trash2, Package, Calculator, Layers } from 'lucide-react';

export interface PurchaseDraftItem {
  id: string;
  productId: string;
  productName: string;
  sku: string;
  category: string;
  unit: string;
  quantityOrdered: number;
  quantityReceived: number;
  costPrice: number;
  lineTotal: number;
  batchNumber?: string;
  expiryDate?: string;
}

interface PurchaseItemRowProps {
  item: PurchaseDraftItem;
  index: number;
  availableProducts: {
    id: string;
    name: string;
    sku: string;
    category: string;
    baseUnit: string;
    buyingPrice: number;
    sellingUnits: { unitName: string }[];
  }[];
  onUpdate: (updated: PurchaseDraftItem) => void;
  onRemove: () => void;
}

const tradeUnitsList = [
  'Crate',
  'Half Crate',
  '50kg Bag',
  'Bag',
  'Half Bag',
  'Drum',
  'Jerrycan',
  '25 Litres',
  '10 Litres',
  '5 Litres',
  'Roll',
  'Half Roll',
  'Kilogram',
  'Paint Bucket',
  'Carton',
  'Pack',
];

export function PurchaseItemRow({ item, index, availableProducts, onUpdate, onRemove }: PurchaseItemRowProps) {
  const handleProductSelect = (prodId: string) => {
    const selectedProd = availableProducts.find((p) => p.id === prodId);
    if (selectedProd) {
      const defaultUnit = selectedProd.baseUnit || selectedProd.sellingUnits[0]?.unitName || '50kg Bag';
      onUpdate({
        ...item,
        productId: selectedProd.id,
        productName: selectedProd.name,
        sku: selectedProd.sku,
        category: selectedProd.category,
        unit: defaultUnit,
        costPrice: selectedProd.buyingPrice || 50000,
        lineTotal: item.quantityOrdered * (selectedProd.buyingPrice || 50000),
      });
    }
  };

  const handleQtyChange = (qty: number) => {
    const validQty = Math.max(1, qty || 1);
    onUpdate({
      ...item,
      quantityOrdered: validQty,
      lineTotal: validQty * item.costPrice,
    });
  };

  const handlePriceChange = (price: number) => {
    const validPrice = Math.max(0, price || 0);
    onUpdate({
      ...item,
      costPrice: validPrice,
      lineTotal: item.quantityOrdered * validPrice,
    });
  };

  return (
    <div className="p-3.5 sm:p-4 rounded-xl bg-slate-50 border border-slate-200/80 space-y-3 relative group">
      <div className="flex items-center justify-between">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-700 bg-white px-2.5 py-1 rounded-md border border-slate-200">
          <Layers size={13} className="text-emerald-600" /> Item #{index + 1}
        </span>
        <button
          onClick={onRemove}
          type="button"
          className="text-slate-400 hover:text-rose-600 p-1 rounded hover:bg-rose-50 transition-colors"
          title="Remove Item"
        >
          <Trash2 size={16} />
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 text-xs">
        {/* Product selector */}
        <div className="sm:col-span-5 space-y-1">
          <label className="block text-[11px] font-semibold text-slate-600">Product Name</label>
          <select
            value={item.productId}
            onChange={(e) => handleProductSelect(e.target.value)}
            className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 transition-all"
          >
            {availableProducts.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name} ({p.sku})
              </option>
            ))}
          </select>
        </div>

        {/* Trade unit selector */}
        <div className="sm:col-span-3 space-y-1">
          <label className="block text-[11px] font-semibold text-slate-600">Trade Unit</label>
          <select
            value={item.unit}
            onChange={(e) => onUpdate({ ...item, unit: e.target.value })}
            className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 transition-all"
          >
            {tradeUnitsList.map((u) => (
              <option key={u} value={u}>
                {u}
              </option>
            ))}
          </select>
        </div>

        {/* Quantity */}
        <div className="sm:col-span-2 space-y-1">
          <label className="block text-[11px] font-semibold text-slate-600">Qty Ordered</label>
          <input
            type="number"
            min={1}
            value={item.quantityOrdered}
            onChange={(e) => handleQtyChange(parseInt(e.target.value) || 1)}
            className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 transition-all"
          />
        </div>

        {/* Unit Cost Price (NGN) */}
        <div className="sm:col-span-2 space-y-1">
          <label className="block text-[11px] font-semibold text-slate-600">Cost Price (₦)</label>
          <input
            type="number"
            min={0}
            step={500}
            value={item.costPrice}
            onChange={(e) => handlePriceChange(parseFloat(e.target.value) || 0)}
            className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 transition-all"
          />
        </div>
      </div>

      <div className="flex items-center justify-between pt-2 border-t border-slate-200/60 text-xs">
        <span className="text-[11px] text-slate-500 font-medium">Category: {item.category || 'General'}</span>
        <div className="font-extrabold text-slate-900">
          Line Total: <span className="text-emerald-700">₦{item.lineTotal.toLocaleString()}</span>
        </div>
      </div>
    </div>
  );
}
