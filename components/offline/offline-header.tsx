'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Wifi,
  WifiOff,
  RefreshCw,
  History,
  GitCompare,
  Smartphone,
  Layers,
  HardDrive,
} from 'lucide-react';
import { ConnectionStatusType } from '@/lib/mock-offline-data';
import { NetworkIndicator } from './network-indicator';

interface OfflineHeaderProps {
  title: string;
  description: string;
  currentTab: 'dashboard' | 'sync' | 'history' | 'conflicts' | 'devices';
  status: ConnectionStatusType;
  pendingCount: number;
  onStatusChange?: (status: ConnectionStatusType) => void;
  onSyncNow?: () => void;
}

export function OfflineHeader({
  title,
  description,
  currentTab,
  status,
  pendingCount,
  onStatusChange,
  onSyncNow,
}: OfflineHeaderProps) {
  const tabs = [
    { id: 'dashboard', label: 'Offline Dashboard', href: '/offline', icon: Layers },
    { id: 'sync', label: 'Outbound Sync Queue', href: '/offline/sync', icon: RefreshCw, badge: pendingCount > 0 ? pendingCount : undefined },
    { id: 'history', label: 'Sync History Logs', href: '/offline/history', icon: History },
    { id: 'conflicts', label: 'Conflict Resolution', href: '/offline/conflicts', icon: GitCompare, badge: '4' },
    { id: 'devices', label: 'Registered Devices', href: '/offline/devices', icon: Smartphone, badge: '4' },
  ];

  return (
    <div className="space-y-4 border-b border-slate-200 dark:border-slate-800 pb-4">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider">
              Offline-First Engine
            </span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
            {title}
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 max-w-2xl mt-0.5">{description}</p>
        </div>

        <div className="flex items-center gap-3">
          <NetworkIndicator
            status={status}
            pendingCount={pendingCount}
            onStatusChange={onStatusChange}
          />
        </div>
      </div>

      {/* Navigation Sub-Tabs */}
      <nav aria-label="Offline Navigation Tabs" className="flex items-center gap-1 overflow-x-auto pb-1 scrollbar-none">
        {tabs.map((tab) => {
          const IconComponent = tab.icon;
          const active = currentTab === tab.id;

          return (
            <Link
              key={tab.id}
              href={tab.href}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
                active
                  ? 'bg-slate-900 text-white shadow-md dark:bg-emerald-600'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-white dark:hover:bg-slate-800'
              }`}
            >
              <IconComponent className="w-4 h-4" />
              <span>{tab.label}</span>
              {tab.badge !== undefined && (
                <span
                  className={`px-1.5 py-0.2 rounded-full text-[10px] font-mono ${
                    active ? 'bg-emerald-500 text-white' : 'bg-amber-100 text-amber-800'
                  }`}
                >
                  {tab.badge}
                </span>
              )}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
