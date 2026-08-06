import React from 'react';
import { Layers } from 'lucide-react';

export interface POSProductUnit {
  unitName: string;
  price: number;
}

interface UnitSelectorProps {
  units: POSProductUnit[];
  selectedUnit: string;
  onSelectUnit: (unit: POSProductUnit) => void;
  className?: string;
}

export function UnitSelector({
  units,
  selectedUnit,
  onSelectUnit,
  className = '',
}: UnitSelectorProps) {
  return (
    <div className={`flex flex-wrap gap-1.5 ${className}`}>
      {units.map((unit) => {
        const isSelected = selectedUnit === unit.unitName;
        return (
          <button
            key={unit.unitName}
            type="button"
            onClick={() => onSelectUnit(unit)}
            className={`px-2.5 py-1 rounded-xl text-xs font-bold transition-all flex items-center gap-1 border ${
              isSelected
                ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                : 'bg-white hover:bg-slate-100 text-slate-700 border-slate-200'
            }`}
          >
            <Layers className={`w-3 h-3 ${isSelected ? 'text-white' : 'text-emerald-600'}`} />
            <span>{unit.unitName}</span>
            <span className={`ml-1 font-mono text-[10px] ${isSelected ? 'text-emerald-100' : 'text-slate-500'}`}>
              ₦{unit.price.toLocaleString()}
            </span>
          </button>
        );
      })}
    </div>
  );
}
