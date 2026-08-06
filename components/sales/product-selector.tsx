'use client';

import React from 'react';
import { Plus, Layers } from 'lucide-react';
import type { POSProductUnit } from './unit-selector';

export interface POSProduct {
  id: string;
  name: string;
  sku: string;
  category: string;
  imageEmoji: string;
  baseStock: number;
  baseUnit: string;
  units: POSProductUnit[];
}

interface ProductSelectorProps {
  products: POSProduct[];
  onAddToCart: (product: POSProduct, unit: POSProductUnit) => void;
}

export function ProductSelector({ products, onAddToCart }: ProductSelectorProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
      {products.map((product) => {
        const defaultUnit = product.units[0];
        const isLowStock = product.baseStock <= 15;

        return (
          <div
            key={product.id}
            className="bg-white rounded-2xl p-3.5 border border-slate-200/80 shadow-xs hover:shadow-md transition-all flex flex-col justify-between space-y-3 group"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div className="w-11 h-11 rounded-xl bg-slate-100 flex items-center justify-center text-2xl shrink-0 group-hover:scale-105 transition-transform border border-slate-200/50">
                  {product.imageEmoji}
                </div>
                <div>
                  <span className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider block">
                    {product.sku}
                  </span>
                  <h3 className="text-xs font-black text-slate-900 tracking-tight leading-snug line-clamp-1">
                    {product.name}
                  </h3>
                  <span className="text-[10px] font-bold text-emerald-700">
                    {product.category}
                  </span>
                </div>
              </div>

              <span
                className={`text-[9px] font-bold px-2 py-0.5 rounded-full border shrink-0 ${
                  isLowStock
                    ? 'bg-amber-100 text-amber-800 border-amber-300'
                    : 'bg-slate-100 text-slate-700 border-slate-200'
                }`}
              >
                Stock: {product.baseStock} {product.baseUnit}s
              </span>
            </div>

            {/* Nigerian Units Selection List */}
            <div className="space-y-1">
              <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">
                Select Trade Unit to Add:
              </span>
              <div className="grid grid-cols-1 gap-1">
                {product.units.map((unit) => (
                  <button
                    key={unit.unitName}
                    type="button"
                    onClick={() => onAddToCart(product, unit)}
                    className="w-full px-2.5 py-1.5 rounded-xl bg-slate-50 hover:bg-emerald-50 border border-slate-200/70 hover:border-emerald-300 text-xs font-bold text-slate-800 hover:text-emerald-900 flex items-center justify-between transition-all group/unit"
                  >
                    <div className="flex items-center gap-1.5 truncate">
                      <Layers className="w-3 h-3 text-emerald-600 shrink-0" />
                      <span className="truncate">{unit.unitName}</span>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <span className="font-extrabold text-slate-900 text-[11px]">
                        ₦{unit.price.toLocaleString()}
                      </span>
                      <span className="w-5 h-5 rounded-md bg-emerald-600 group-hover/unit:bg-emerald-700 text-white flex items-center justify-center text-xs font-bold shadow-xs">
                        <Plus className="w-3 h-3" />
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
