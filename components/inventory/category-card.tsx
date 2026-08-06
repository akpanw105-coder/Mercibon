import React from 'react';
import Link from 'next/link';
import { Layers, ArrowRight, Edit3, Trash2 } from 'lucide-react';

/**
 * Display shape for a category card. Defined structurally so both the mock
 * data (inventory dashboard, out of scope) and the real category stats
 * returned by the server actions satisfy it.
 */
export interface CategoryCardView {
  readonly id: string;
  readonly name: string;
  readonly code: string;
  readonly description: string | null;
  readonly productCount: number;
  readonly totalStockQuantity: string;
  readonly totalInventoryValue: number;
}

interface CategoryCardProps {
  category: CategoryCardView;
  onEdit?: (category: CategoryCardView) => void;
  onDelete?: (category: CategoryCardView) => void;
}

export function CategoryCard({ category, onEdit, onDelete }: CategoryCardProps) {
  return (
    <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/80 shadow-sm hover:shadow-md transition-all flex flex-col justify-between space-y-4 group">
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
            <Layers className="w-5 h-5 text-emerald-600" />
          </div>
          <div>
            <span className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider">
              {category.code}
            </span>
            <h3 className="text-sm font-extrabold text-slate-900 tracking-tight leading-snug">
              {category.name}
            </h3>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-slate-100 text-slate-700">
            {category.productCount} Products
          </span>

          {(onEdit || onDelete) && (
            <div className="flex items-center gap-1">
              {onEdit && (
                <button
                  type="button"
                  onClick={() => onEdit(category)}
                  className="p-1.5 rounded-lg bg-slate-100 hover:bg-emerald-50 hover:text-emerald-700 text-slate-600 transition-colors"
                  title={`Edit ${category.name}`}
                >
                  <Edit3 className="w-3.5 h-3.5" />
                </button>
              )}
              {onDelete && (
                <button
                  type="button"
                  onClick={() => onDelete(category)}
                  className="p-1.5 rounded-lg bg-slate-100 hover:bg-rose-50 hover:text-rose-600 text-slate-600 transition-colors"
                  title={`Delete ${category.name}`}
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      <p className="text-xs text-slate-500 line-clamp-2">{category.description}</p>

      <div className="pt-3 border-t border-slate-100 grid grid-cols-2 gap-2 text-xs">
        <div>
          <span className="text-[10px] text-slate-400 font-medium block">Total Available Stock</span>
          <span className="font-extrabold text-slate-900">{category.totalStockQuantity}</span>
        </div>

        <div>
          <span className="text-[10px] text-slate-400 font-medium block">Est. Inventory Value</span>
          <span className="font-extrabold text-emerald-700">
            ₦{category.totalInventoryValue.toLocaleString()}
          </span>
        </div>
      </div>

      <Link
        href={`/inventory/products?category=${encodeURIComponent(category.name)}`}
        className="w-full py-2 bg-slate-50 hover:bg-emerald-50 text-slate-700 hover:text-emerald-800 border border-slate-200 hover:border-emerald-300 rounded-xl text-xs font-bold transition-colors flex items-center justify-center gap-1.5"
      >
        <span>View Products in {category.code}</span>
        <ArrowRight className="w-3.5 h-3.5" />
      </Link>
    </div>
  );
}
