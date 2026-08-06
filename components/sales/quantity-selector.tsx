import React from 'react';
import { Plus, Minus } from 'lucide-react';

interface QuantitySelectorProps {
  quantity: number;
  onChange: (newQty: number) => void;
  min?: number;
  max?: number;
  size?: 'sm' | 'md' | 'lg';
}

export function QuantitySelector({
  quantity,
  onChange,
  min = 1,
  max = 9999,
  size = 'md',
}: QuantitySelectorProps) {
  const handleDecrement = () => {
    if (quantity > min) {
      onChange(quantity - 1);
    }
  };

  const handleIncrement = () => {
    if (quantity < max) {
      onChange(quantity + 1);
    }
  };

  const buttonClass =
    size === 'sm'
      ? 'w-6 h-6 text-xs'
      : size === 'lg'
      ? 'w-10 h-10 text-base'
      : 'w-8 h-8 text-sm';

  const inputClass =
    size === 'sm'
      ? 'w-10 text-xs'
      : size === 'lg'
      ? 'w-16 text-lg font-black'
      : 'w-12 text-sm font-bold';

  return (
    <div className="inline-flex items-center bg-slate-100 rounded-xl p-0.5 border border-slate-200">
      <button
        type="button"
        onClick={handleDecrement}
        disabled={quantity <= min}
        className={`${buttonClass} rounded-lg bg-white hover:bg-slate-200 text-slate-800 flex items-center justify-center font-bold transition-colors disabled:opacity-40 shadow-xs`}
        title="Decrease quantity"
      >
        <Minus className="w-3.5 h-3.5 text-slate-700" />
      </button>

      <input
        type="number"
        value={quantity}
        min={min}
        max={max}
        onChange={(e) => {
          const val = parseInt(e.target.value) || min;
          onChange(Math.max(min, Math.min(max, val)));
        }}
        className={`${inputClass} text-center bg-transparent text-slate-900 focus:outline-none focus:ring-1 focus:ring-emerald-500 rounded-md mx-0.5 font-bold`}
      />

      <button
        type="button"
        onClick={handleIncrement}
        disabled={quantity >= max}
        className={`${buttonClass} rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white flex items-center justify-center font-bold transition-colors disabled:opacity-40 shadow-xs`}
        title="Increase quantity"
      >
        <Plus className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}
