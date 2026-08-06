'use client';

import React, { useState } from 'react';
import { ConnectionStatusType } from '@/lib/mock-offline-data';
import { Wifi, WifiOff, RefreshCw, ChevronDown, Check } from 'lucide-react';

interface NetworkIndicatorProps {
  status: ConnectionStatusType;
  pendingCount?: number;
  onStatusChange?: (status: ConnectionStatusType) => void;
}

export function NetworkIndicator({
  status,
  pendingCount = 0,
  onStatusChange,
}: NetworkIndicatorProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  const getIndicatorProps = () => {
    switch (status) {
      case 'online':
      case 'sync_complete':
        return {
          dotBg: 'bg-emerald-500',
          textColor: 'text-emerald-700',
          badgeBg: 'bg-emerald-50 border-emerald-200',
          label: 'Online',
          icon: Wifi,
        };
      case 'offline':
        return {
          dotBg: 'bg-rose-500',
          textColor: 'text-rose-700',
          badgeBg: 'bg-rose-50 border-rose-200',
          label: 'Offline Mode',
          icon: WifiOff,
        };
      case 'slow':
        return {
          dotBg: 'bg-amber-500',
          textColor: 'text-amber-700',
          badgeBg: 'bg-amber-50 border-amber-200',
          label: 'Slow Net',
          icon: Wifi,
        };
      case 'reconnecting':
      case 'synchronizing':
        return {
          dotBg: 'bg-blue-500 animate-pulse',
          textColor: 'text-blue-700',
          badgeBg: 'bg-blue-50 border-blue-200',
          label: status === 'synchronizing' ? 'Syncing...' : 'Reconnecting...',
          icon: RefreshCw,
        };
      case 'sync_failed':
        return {
          dotBg: 'bg-rose-600',
          textColor: 'text-rose-800',
          badgeBg: 'bg-rose-100 border-rose-300',
          label: 'Sync Error',
          icon: WifiOff,
        };
    }
  };

  const props = getIndicatorProps();
  const IconComponent = props.icon;

  const statuses: { value: ConnectionStatusType; label: string; icon: string }[] = [
    { value: 'online', label: 'Online (Connected)', icon: '🟢' },
    { value: 'offline', label: 'Offline (No Internet)', icon: '🔴' },
    { value: 'slow', label: 'Slow Connection (3G)', icon: '🟡' },
    { value: 'synchronizing', label: 'Syncing Queue...', icon: '⚡' },
    { value: 'sync_failed', label: 'Sync Failed', icon: '⚠️' },
  ];

  return (
    <div className="relative inline-block text-left">
      <button
        type="button"
        onClick={() => setMenuOpen(!menuOpen)}
        className={`flex items-center gap-2 px-3 py-1.5 rounded-full border text-xs font-semibold transition-all hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 ${props.badgeBg} ${props.textColor}`}
        aria-label="Network Status Indicator"
      >
        <span className={`w-2 h-2 rounded-full ${props.dotBg}`} />
        <IconComponent
          className={`w-3.5 h-3.5 ${
            status === 'synchronizing' || status === 'reconnecting' ? 'animate-spin' : ''
          }`}
        />
        <span>{props.label}</span>
        {pendingCount > 0 && (
          <span className="bg-amber-500 text-white text-[10px] font-extrabold px-1.5 py-0.2 rounded-full">
            {pendingCount}
          </span>
        )}
        <ChevronDown className="w-3 h-3 opacity-60" />
      </button>

      {menuOpen && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setMenuOpen(false)} />
          <div className="absolute right-0 mt-2 w-56 rounded-xl bg-white shadow-xl border border-slate-200 z-50 p-1 space-y-1 text-xs">
            <div className="px-3 py-2 border-b border-slate-100 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
              Simulate Network State
            </div>
            {statuses.map((st) => (
              <button
                key={st.value}
                onClick={() => {
                  onStatusChange?.(st.value);
                  setMenuOpen(false);
                }}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-left transition-colors ${
                  status === st.value
                    ? 'bg-slate-100 font-bold text-slate-900'
                    : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center gap-2">
                  <span>{st.icon}</span>
                  <span>{st.label}</span>
                </div>
                {status === st.value && <Check className="w-3.5 h-3.5 text-emerald-600" />}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
