import React from 'react';
import type { SupplierProductView } from '@/lib/suppliers-view';
import { Package, Clock, ShoppingCart, Tag } from 'lucide-react';

interface SupplierProductsProps {
  products: SupplierProductView[];
  supplierName: string;
}

export function SupplierProducts({ products, supplierName }: SupplierProductsProps) {
  return (
    <div className="bg-white rounded-2xl p-5 border border-slate-200/90 shadow-sm space-y-4">
      <div className="flex items-center justify-between border-b border-slate-100 pb-3">
        <div className="flex items-center gap-2">
          <Package className="w-5 h-5 text-emerald-600" />
          <h3 className="text-sm font-extrabold text-slate-900 tracking-tight">
            Products & Commodities Catalog
          </h3>
        </div>
        <span className="text-xs font-bold text-slate-500 bg-slate-100 px-2.5 py-0.5 rounded-full">
          {products.length} Items Supplied
        </span>
      </div>

      {products.length === 0 ? (
        <p className="text-xs text-slate-400 italic py-4 text-center">
          No catalog products associated with this supplier yet.
        </p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {products.map((p) => (
            <div
              key={p.productId}
              className="p-3.5 bg-slate-50/90 rounded-xl border border-slate-200/80 hover:bg-white hover:shadow-xs transition-all space-y-2"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h4 className="text-xs font-black text-slate-900 leading-snug">
                    {p.productName}
                  </h4>
                  <span className="text-[10px] text-slate-500 font-semibold">{p.category}</span>
                </div>
                <span className="text-[10px] font-extrabold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded-md">
                  {p.suppliedUnit}
                </span>
              </div>

              <div className="flex items-center justify-between text-xs pt-1 border-t border-slate-200/60">
                <div>
                  <span className="text-[9px] text-slate-400 uppercase font-bold block">
                    Wholesale Price
                  </span>
                  <span className="font-mono font-extrabold text-slate-900">
                    ₦{p.wholesaleUnitPrice.toLocaleString()}
                  </span>
                </div>

                <div className="text-right">
                  <span className="text-[9px] text-slate-400 uppercase font-bold block">
                    Lead Time
                  </span>
                  <span className="font-semibold text-slate-700 flex items-center justify-end gap-1">
                    <Clock className="w-3 h-3 text-slate-400" />
                    {p.leadTimeDays} Days
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
