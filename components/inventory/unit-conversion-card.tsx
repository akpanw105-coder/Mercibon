import React from 'react';
import { Layers } from 'lucide-react';
import type { ProductSellingUnitView } from './product-view';

interface UnitConversionCardProps {
  baseUnit: string;
  units: ProductSellingUnitView[];
  productName?: string;
}

export function UnitConversionCard({
  baseUnit,
  units,
  productName,
}: UnitConversionCardProps) {
  return (
    <div className="bg-slate-50/80 rounded-xl p-3.5 border border-slate-200/80 space-y-2.5">
      <div className="flex items-center justify-between text-xs">
        <div className="flex items-center gap-1.5 font-bold text-slate-800">
          <Layers className="w-4 h-4 text-emerald-600" />
          <span>Multi-Unit Trade Pricing Structure</span>
        </div>
        <span className="text-[10px] font-semibold text-slate-400">
          Base: {baseUnit}
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 text-xs">
        {units.map((unit, idx) => (
          <div
            key={idx}
            className={`p-2.5 rounded-lg border flex flex-col justify-between ${
              unit.isBaseUnit
                ? 'bg-emerald-50/60 border-emerald-300 text-emerald-950 font-semibold'
                : 'bg-white border-slate-200 text-slate-700'
            }`}
          >
            <div className="flex items-center justify-between text-[11px]">
              <span className="font-bold truncate">{unit.unitName}</span>
              {unit.isBaseUnit && (
                <span className="text-[9px] bg-emerald-600 text-white font-extrabold px-1.5 py-0.2 rounded">
                  BASE
                </span>
              )}
            </div>

            <div className="mt-1 flex items-baseline justify-between">
              <span className="text-[10px] text-slate-400">Retail Price:</span>
              <span className="font-extrabold text-slate-900">
                ₦{unit.sellingPrice.toLocaleString()}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
