'use client';

import React from 'react';

interface SettingItemProps {
  title: string;
  description?: string;
  children: React.ReactNode;
  icon?: React.ElementType;
}

export function SettingItem({ title, description, children, icon: Icon }: SettingItemProps) {
  return (
    <div className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors">
      <div className="space-y-0.5 flex-1 pr-2">
        <div className="flex items-center gap-2">
          {Icon && <Icon className="w-4 h-4 text-slate-500 shrink-0" />}
          <h4 className="text-xs font-extrabold text-slate-900 dark:text-white">{title}</h4>
        </div>
        {description && <p className="text-[11px] text-slate-500 font-medium leading-relaxed">{description}</p>}
      </div>
      <div className="shrink-0">{children}</div>
    </div>
  );
}
