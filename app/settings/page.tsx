'use client';

import React from 'react';
import Link from 'next/link';
import { SettingsHeader } from '@/components/settings/settings-header';
import { SettingsSidebar, settingsNavItems } from '@/components/settings/settings-sidebar';
import {
  Building2,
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

export default function SettingsOverviewPage() {
  return (
    <div className="space-y-6">
      <SettingsHeader
        title="Settings & Administration Hub"
        description="Configure business identity, external POS integrations, inventory thresholds, security rules, and system diagnostics for Mercibon Ventures."
      />

      <div className="flex flex-col lg:flex-row gap-6">
        <SettingsSidebar />

        <div className="flex-1 space-y-6">
          {/* Hero Banner */}
          <div className="bg-gradient-to-r from-slate-900 via-emerald-950 to-slate-900 text-white p-6 rounded-2xl shadow-md border border-slate-800 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono font-bold text-emerald-400 bg-emerald-950/80 px-2.5 py-0.5 rounded-full border border-emerald-800">
                HQ Administration Suite
              </span>
              <span className="text-xs font-mono text-slate-300">Mercibon RBMS v2.4.0</span>
            </div>
            <div>
              <h2 className="text-xl font-black tracking-tight">System Configuration & Governance</h2>
              <p className="text-xs text-slate-300 max-w-xl font-medium mt-1">
                Customize operational policies for Etim Edem Park Main Store, Watt Market Depot, Bogobiri Depot, and Marian Market Annex.
              </p>
            </div>
          </div>

          {/* Quick Settings Category Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {settingsNavItems
              .filter((item) => item.href !== '/settings')
              .map((item) => {
                const Icon = item.icon;

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="p-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md hover:border-emerald-500/50 transition-all flex flex-col justify-between space-y-3 group"
                  >
                    <div className="flex items-center justify-between">
                      <div className="p-3 rounded-xl bg-slate-100 dark:bg-slate-800 text-emerald-600 dark:text-emerald-400 group-hover:bg-emerald-600 group-hover:text-white transition-colors">
                        <Icon className="w-5 h-5" />
                      </div>
                      {item.badge && (
                        <span className="text-[10px] font-mono font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 px-2 py-0.5 rounded">
                          {item.badge}
                        </span>
                      )}
                    </div>

                    <div>
                      <h3 className="text-sm font-extrabold text-slate-900 dark:text-white group-hover:text-emerald-600 transition-colors">
                        {item.name}
                      </h3>
                      <p className="text-xs text-slate-500 font-medium mt-0.5">
                        Configure {item.name.toLowerCase()} rules and defaults.
                      </p>
                    </div>

                    <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs font-bold text-emerald-600">
                      <span>Manage Settings</span>
                      <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </div>
                  </Link>
                );
              })}
          </div>
        </div>
      </div>
    </div>
  );
}
