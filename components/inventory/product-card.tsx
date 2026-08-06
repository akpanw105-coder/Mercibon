import React from 'react';
import Link from 'next/link';
import { Eye, Edit3, Layers } from 'lucide-react';
import type { ProductListItem } from './product-view';
import { StockBadge } from './stock-badge';
import { QuantityDisplay } from './quantity-display';

interface ProductCardProps {
  product: ProductListItem;
}

export function ProductCard({ product }: ProductCardProps) {
  return (
    <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/80 shadow-sm hover:shadow-md transition-all flex flex-col justify-between space-y-3.5 group">
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-slate-100 flex items-center justify-center text-2xl shrink-0 group-hover:scale-105 transition-transform border border-slate-200/60">
            {product.imagePlaceholder}
          </div>
          <div>
            <span className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider block">
              {product.sku}
            </span>
            <h3 className="text-sm font-extrabold text-slate-900 tracking-tight leading-snug">
              {product.name}
            </h3>
            <span className="text-[11px] font-semibold text-emerald-700">
              {product.category}
            </span>
          </div>
        </div>

        <StockBadge status={product.stockStatus} />
      </div>

      <p className="text-xs text-slate-500 line-clamp-2">{product.description}</p>

      {/* Available Stock & Price Details */}
      <div className="bg-slate-50/80 p-3 rounded-xl border border-slate-200/60 grid grid-cols-2 gap-2 text-xs">
        <div>
          <span className="text-[10px] text-slate-400 font-medium block">Available Stock</span>
          <QuantityDisplay
            quantity={product.availableQuantity}
            baseUnit={product.baseUnit}
            reorderLevel={product.reorderLevel}
          />
        </div>

        <div className="text-right">
          <span className="text-[10px] text-slate-400 font-medium block">Retail Selling Price</span>
          <span className="font-black text-slate-900 text-base">
            ₦{product.sellingPrice.toLocaleString()}
          </span>
          <span className="text-[10px] text-slate-400 block">
            Cost: ₦{product.buyingPrice.toLocaleString()}
          </span>
        </div>
      </div>

      {/* Units Selling Preview */}
      <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1">
        <span className="flex items-center gap-1 font-semibold text-slate-600">
          <Layers className="w-3.5 h-3.5 text-emerald-600" />
          {product.sellingUnits.length} Trade Unit Options
        </span>
        <span className="font-bold text-slate-900">
          Valuation: ₦{product.inventoryValue.toLocaleString()}
        </span>
      </div>

      <div className="pt-2 border-t border-slate-100 grid grid-cols-2 gap-2">
        <Link
          href={`/inventory/products/${product.id}`}
          className="py-1.5 px-3 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-bold transition-colors text-center flex items-center justify-center gap-1.5"
        >
          <Eye className="w-3.5 h-3.5 text-slate-600" />
          <span>View Details</span>
        </Link>

        <Link
          href={`/inventory/products/${product.id}/edit`}
          className="py-1.5 px-3 bg-white hover:bg-emerald-50 text-slate-700 hover:text-emerald-800 border border-slate-200 hover:border-emerald-300 rounded-xl text-xs font-bold transition-colors text-center flex items-center justify-center gap-1.5"
        >
          <Edit3 className="w-3.5 h-3.5" />
          <span>Edit Product</span>
        </Link>
      </div>
    </div>
  );
}
