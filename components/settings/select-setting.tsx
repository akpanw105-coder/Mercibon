'use client';

import React from 'react';
import { SettingItem } from './setting-item';

interface OptionItem {
  value: string;
  label: string;
}

interface SelectSettingProps {
  title: string;
  description?: string;
  value: string;
  onChange: (val: string) => void;
  options: OptionItem[] | string[];
  disabled?: boolean;
  icon?: React.ElementType;
}

export function SelectSetting({
  title,
  description,
  value,
  onChange,
  options,
  disabled = false,
  icon,
}: SelectSettingProps) {
  return (
    <SettingItem title={title} description={description} icon={icon}>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
        className="px-3 py-1.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500 min-w-[160px]"
      >
        {options.map((opt) => {
          const val = typeof opt === 'string' ? opt : opt.value;
          const label = typeof opt === 'string' ? opt : opt.label;
          return (
            <option key={val} value={val}>
              {label}
            </option>
          );
        })}
      </select>
    </SettingItem>
  );
}
