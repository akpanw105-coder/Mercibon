'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Building2,
  Monitor,
  Boxes,
  Receipt,
  Bell,
  Shield,
  Palette,
  Database,
  Cpu,
  HelpCircle,
  Info,
  Smartphone,
  CheckCircle2,
  Sliders,
  ChevronRight,
} from 'lucide-react';

export interface SettingNavItem {
  name: string;
  href: string;
  icon: React.ElementType;
  badge?: string;
  category: 'Business' | 'System' | 'App' | 'Help';
}

export const settingsNavItems: SettingNavItem[] = [
  { name: 'Overview', href: '/settings', icon: Sliders, category: 'Business' },
  { name: 'Business Profile', href: '/settings/business', icon: Building2, category: 'Business' },
  { name: 'External POS Integration', href: '/settings/pos', icon: Monitor, category: 'Business' },
  { name: 'Inventory Rules', href: '/settings/inventory', icon: Boxes, category: 'Business' },
  { name: 'Sales & Receipts', href: '/settings/sales', icon: Receipt, category: 'Business' },
  { name: 'Notifications', href: '/settings/notifications', icon: Bell, category: 'System' },
  { name: 'Security & Sessions', href: '/settings/security', icon: Shield, category: 'System' },
  { name: 'Appearance', href: '/settings/appearance', icon: Palette, category: 'App' },
  { name: 'Backup & Restore', href: '/settings/backup', icon: Database, category: 'System' },
  { name: 'PWA & Offline App', href: '/settings/pwa', icon: Smartphone, badge: 'PWA', category: 'App' },
  { name: 'System Diagnostics', href: '/settings/system', icon: Cpu, category: 'System' },
  { name: 'Production Readiness', href: '/settings/production', icon: CheckCircle2, badge: '100%', category: 'System' },
  { name: 'Help & Shortcuts', href: '/settings/help', icon: HelpCircle, category: 'Help' },
  { name: 'About RBMS', href: '/settings/about', icon: Info, category: 'Help' },
];

export function SettingsSidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-full lg:w-64 shrink-0 space-y-4">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-3 shadow-sm space-y-1">
        <div className="px-3 py-2 text-[10px] font-black tracking-wider text-slate-400 uppercase">
          Settings Categories
        </div>

        <nav className="space-y-1">
          {settingsNavItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-bold transition-all ${
                  isActive
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-slate-500'}`} />
                  <span>{item.name}</span>
                </div>

                <div className="flex items-center gap-1">
                  {item.badge && (
                    <span
                      className={`text-[9px] font-extrabold px-1.5 py-0.5 rounded ${
                        isActive
                          ? 'bg-emerald-700 text-white'
                          : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                  <ChevronRight
                    className={`w-3.5 h-3.5 opacity-50 ${isActive ? 'text-white' : 'text-slate-400'}`}
                  />
                </div>
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Quick Info Box */}
      <div className="p-4 rounded-2xl bg-gradient-to-br from-slate-900 to-indigo-950 text-white text-xs space-y-2 border border-slate-800">
        <span className="text-[10px] font-mono text-emerald-400 uppercase font-bold block">
          Mercibon RBMS HQ
        </span>
        <p className="font-extrabold">Etim Edem Park Depot</p>
        <p className="text-[11px] text-slate-300">Calabar, Cross River State, Nigeria</p>
        <div className="pt-2 border-t border-slate-800 flex items-center justify-between text-[10px] text-slate-400 font-mono">
          <span>Status: UI Only</span>
          <span className="text-emerald-400 font-bold">● Production Ready</span>
        </div>
      </div>
    </aside>
  );
}
