'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Settings,
  Building,
  Monitor,
  Boxes,
  Receipt,
  Bell,
  ShieldCheck,
  Palette,
  Database,
  Cpu,
  HelpCircle,
  Info,
  Smartphone,
  CheckCircle2,
  ArrowRight,
} from 'lucide-react';
import { Button } from '@/components/ui/button';

interface SettingsHeaderProps {
  title: string;
  description: string;
  currentTab?: string;
  actionButton?: React.ReactNode;
}

export function SettingsHeader({ title, description, currentTab = 'general', actionButton }: SettingsHeaderProps) {
  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-2xl bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 shrink-0">
            <Settings className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 px-2 py-0.5 rounded-full border border-emerald-200 dark:border-emerald-800">
                System Administration
              </span>
              <span className="text-xs font-mono font-semibold text-slate-400">v2.4.0</span>
            </div>
            <h1 className="text-xl font-black text-slate-900 dark:text-white tracking-tight">{title}</h1>
            <p className="text-xs text-slate-500 font-medium max-w-2xl">{description}</p>
          </div>
        </div>

        {actionButton && <div className="shrink-0">{actionButton}</div>}
      </div>
    </div>
  );
}
