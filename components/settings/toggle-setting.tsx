'use client';

import React from 'react';
import { Switch } from '@/components/ui/switch';
import { SettingItem } from './setting-item';

interface ToggleSettingProps {
  title: string;
  description?: string;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  disabled?: boolean;
  icon?: React.ElementType;
}

export function ToggleSetting({
  title,
  description,
  checked,
  onCheckedChange,
  disabled = false,
  icon,
}: ToggleSettingProps) {
  return (
    <SettingItem title={title} description={description} icon={icon}>
      <div className="flex items-center gap-2">
        <Switch
          checked={checked}
          onCheckedChange={onCheckedChange}
          disabled={disabled}
          className="data-[state=checked]:bg-emerald-600"
        />
        <span className="text-[11px] font-mono font-bold text-slate-500 min-w-[32px]">
          {checked ? 'ON' : 'OFF'}
        </span>
      </div>
    </SettingItem>
  );
}
