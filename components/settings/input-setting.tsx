'use client';

import React from 'react';
import { SettingItem } from './setting-item';

interface InputSettingProps {
  title: string;
  description?: string;
  value: string | number;
  onChange: (val: string) => void;
  type?: 'text' | 'number' | 'email' | 'url';
  placeholder?: string;
  disabled?: boolean;
  icon?: React.ElementType;
}

export function InputSetting({
  title,
  description,
  value,
  onChange,
  type = 'text',
  placeholder,
  disabled = false,
  icon,
}: InputSettingProps) {
  return (
    <SettingItem title={title} description={description} icon={icon}>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        disabled={disabled}
        className="px-3 py-1.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500 w-full sm:w-60"
      />
    </SettingItem>
  );
}
