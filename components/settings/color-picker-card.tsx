'use client';

import React from 'react';
import { Palette, Check } from 'lucide-react';

interface ColorOption {
  id: string;
  name: string;
  primaryClass: string;
  accentClass: string;
}

const colorOptions: ColorOption[] = [
  { id: 'emerald', name: 'Emerald Forest (Default)', primaryClass: 'bg-emerald-600', accentClass: 'border-emerald-600' },
  { id: 'indigo', name: 'Indigo Corporate', primaryClass: 'bg-indigo-600', accentClass: 'border-indigo-600' },
  { id: 'blue', name: 'Ocean Sapphire', primaryClass: 'bg-blue-600', accentClass: 'border-blue-600' },
  { id: 'purple', name: 'Royal Purple', primaryClass: 'bg-purple-600', accentClass: 'border-purple-600' },
  { id: 'amber', name: 'Warm Amber Gold', primaryClass: 'bg-amber-600', accentClass: 'border-amber-600' },
];

interface ColorPickerCardProps {
  selectedColor: string;
  onSelectColor: (id: string) => void;
}

export function ColorPickerCard({ selectedColor, onSelectColor }: ColorPickerCardProps) {
  return (
    <div className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
      <div className="flex items-center gap-2">
        <Palette className="w-4 h-4 text-emerald-600" />
        <h3 className="text-xs font-extrabold text-slate-900 dark:text-white">System Brand Accent Color</h3>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-xs">
        {colorOptions.map((c) => {
          const isSelected = selectedColor === c.id;

          return (
            <button
              key={c.id}
              onClick={() => onSelectColor(c.id)}
              className={`p-2.5 rounded-xl border text-left flex items-center justify-between transition-all ${
                isSelected
                  ? 'border-emerald-600 bg-emerald-50/50 dark:bg-emerald-950/40 ring-2 ring-emerald-500/20'
                  : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
            >
              <div className="flex items-center gap-2">
                <div className={`w-4 h-4 rounded-full ${c.primaryClass}`} />
                <span className="font-extrabold text-[11px] text-slate-900 dark:text-white">{c.name.split(' ')[0]}</span>
              </div>
              {isSelected && <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />}
            </button>
          );
        })}
      </div>
    </div>
  );
}
