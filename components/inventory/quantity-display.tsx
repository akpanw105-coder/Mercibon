import React from 'react';

interface QuantityDisplayProps {
  quantity: number;
  baseUnit: string;
  reorderLevel?: number;
  showWarning?: boolean;
}

export function QuantityDisplay({
  quantity,
  baseUnit,
  reorderLevel,
  showWarning = true,
}: QuantityDisplayProps) {
  const isZero = quantity === 0;
  const isLow = reorderLevel !== undefined && quantity <= reorderLevel && quantity > 0;

  return (
    <div className="flex flex-col">
      <div className="flex items-baseline gap-1.5">
        <span
          className={`text-base font-black tracking-tight ${
            isZero
              ? 'text-rose-600'
              : isLow
              ? 'text-amber-700'
              : 'text-slate-900'
          }`}
        >
          {quantity.toLocaleString()}
        </span>
        <span className="text-xs font-semibold text-slate-500">{baseUnit}</span>
      </div>

      {reorderLevel !== undefined && showWarning && (
        <span className="text-[10px] text-slate-400 font-medium">
          Reorder at: {reorderLevel} {baseUnit}
        </span>
      )}
    </div>
  );
}
