import React from 'react';
import Link from 'next/link';
import { Eye, Edit3, Layers } from 'lucide-react';
import type { ProductListItem } from './product-view';
import { StockBadge } from './stock-badge';
import { QuantityDisplay } from './quantity-display';

interface ProductTableProps {
  products: ProductListItem[];
}

export function ProductTable({ products }: ProductTableProps) {
  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs text-slate-700 min-w-[850px]">
          <thead className="bg-slate-50 text-[10px] font-bold uppercase tracking-wider text-slate-400 border-b border-slate-200/80">
            <tr>
              <th className="py-3 px-4">Item & SKU</th>
              <th className="py-3 px-4">Category & Brand</th>
              <th className="py-3 px-4">Available Stock</th>
              <th className="py-3 px-4 text-right">Buying Cost</th>
              <th className="py-3 px-4 text-right">Selling Price</th>
              <th className="py-3 px-4">Trade Units</th>
              <th className="py-3 px-4 text-center">Stock Status</th>
              <th className="py-3 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {products.map((prod) => (
              <tr key={prod.id} className="hover:bg-slate-50/80 transition-colors">
                <td className="py-3 px-4">
                  <div className="flex items-center gap-2.5">
                    <span className="text-xl p-1.5 bg-slate-100 rounded-lg shrink-0">
                      {prod.imagePlaceholder}
                    </span>
                    <div>
                      <Link
                        href={`/inventory/products/${prod.id}`}
                        className="font-extrabold text-slate-900 hover:text-emerald-700 transition-colors"
                      >
                        {prod.name}
                      </Link>
                      <span className="text-[10px] text-slate-400 font-mono block">
                        {prod.sku}
                      </span>
                    </div>
                  </div>
                </td>

                <td className="py-3 px-4">
                  <p className="font-bold text-slate-800">{prod.category}</p>
                  <span className="text-[10px] text-slate-400">{prod.brand}</span>
                </td>

                <td className="py-3 px-4">
                  <QuantityDisplay
                    quantity={prod.availableQuantity}
                    baseUnit={prod.baseUnit}
                    reorderLevel={prod.reorderLevel}
                  />
                </td>

                <td className="py-3 px-4 text-right font-medium text-slate-600">
                  ₦{prod.buyingPrice.toLocaleString()}
                </td>

                <td className="py-3 px-4 text-right font-black text-slate-900 text-sm">
                  ₦{prod.sellingPrice.toLocaleString()}
                </td>

                <td className="py-3 px-4">
                  <span className="bg-slate-100 text-slate-700 font-semibold px-2 py-0.5 rounded-md text-[11px] inline-flex items-center gap-1">
                    <Layers className="w-3 h-3 text-emerald-600" />
                    {prod.sellingUnits.length} Units
                  </span>
                </td>

                <td className="py-3 px-4 text-center">
                  <StockBadge status={prod.stockStatus} />
                </td>

                <td className="py-3 px-4 text-right whitespace-nowrap">
                  <div className="flex items-center justify-end gap-1.5">
                    <Link
                      href={`/inventory/products/${prod.id}`}
                      className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors"
                      title="View Details"
                    >
                      <Eye className="w-3.5 h-3.5 text-slate-600" />
                    </Link>

                    <Link
                      href={`/inventory/products/${prod.id}/edit`}
                      className="p-1.5 rounded-lg bg-slate-100 hover:bg-emerald-50 hover:text-emerald-700 text-slate-700 transition-colors"
                      title="Edit Product"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
