'use client';

import React from 'react';
import { ConnectionStatusType } from '@/lib/mock-offline-data';
import { Wifi, WifiOff, RefreshCw, AlertTriangle, CheckCircle2, XCircle, Gauge } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

interface ConnectionStatusProps {
  status: ConnectionStatusType;
  onStatusChange?: (newStatus: ConnectionStatusType) => void;
  compact?: boolean;
}

export function ConnectionStatus({ status, onStatusChange, compact = false }: ConnectionStatusProps) {
  const getStatusConfig = (st: ConnectionStatusType) => {
    switch (st) {
      case 'online':
        return {
          label: 'Online & Connected',
          badgeVariant: 'success' as const,
          bgColor: 'bg-emerald-50 text-emerald-800 border-emerald-200',
          dotColor: 'bg-emerald-500',
          icon: Wifi,
          description: 'High-speed cloud connection active. Real-time updates enabled.',
          ping: '28 ms',
          speed: '12.4 Mbps',
        };
      case 'offline':
        return {
          label: 'Offline Mode',
          badgeVariant: 'danger' as const,
          bgColor: 'bg-rose-50 text-rose-800 border-rose-200',
          dotColor: 'bg-rose-500',
          icon: WifiOff,
          description: 'No internet detected. All transactions saved locally in browser queue.',
          ping: 'N/A',
          speed: '0 Mbps',
        };
      case 'slow':
        return {
          label: 'Slow Connection (2G/3G)',
          badgeVariant: 'warning' as const,
          bgColor: 'bg-amber-50 text-amber-800 border-amber-200',
          dotColor: 'bg-amber-500',
          icon: Gauge,
          description: 'High latency detected. Low bandwidth mode activated to save data.',
          ping: '450 ms',
          speed: '128 Kbps',
        };
      case 'reconnecting':
        return {
          label: 'Reconnecting...',
          badgeVariant: 'warning' as const,
          bgColor: 'bg-amber-50 text-amber-800 border-amber-200',
          dotColor: 'bg-amber-500 animate-ping',
          icon: RefreshCw,
          description: 'Attempting connection handshake with Mercibon cloud server...',
          ping: 'Retrying',
          speed: 'Measuring...',
        };
      case 'synchronizing':
        return {
          label: 'Synchronizing Queue',
          badgeVariant: 'info' as const,
          bgColor: 'bg-blue-50 text-blue-800 border-blue-200',
          dotColor: 'bg-blue-500 animate-ping',
          icon: RefreshCw,
          description: 'Uploading local queue transactions to central ledger database.',
          ping: '35 ms',
          speed: '8.2 Mbps',
        };
      case 'sync_complete':
        return {
          label: 'Sync Complete',
          badgeVariant: 'success' as const,
          bgColor: 'bg-emerald-50 text-emerald-800 border-emerald-200',
          dotColor: 'bg-emerald-500',
          icon: CheckCircle2,
          description: 'All local records successfully committed and validated on cloud.',
          ping: '30 ms',
          speed: '14.1 Mbps',
        };
      case 'sync_failed':
        return {
          label: 'Sync Failed',
          badgeVariant: 'danger' as const,
          bgColor: 'bg-rose-50 text-rose-800 border-rose-200',
          dotColor: 'bg-rose-500',
          icon: XCircle,
          description: 'Synchronization encountered errors. Retry or resolve conflicts.',
          ping: 'Timeout',
          speed: '0 Mbps',
        };
    }
  };

  const config = getStatusConfig(status);
  const IconComponent = config.icon;

  if (compact) {
    return (
      <div className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full border text-xs font-semibold ${config.bgColor}`}>
        <span className={`w-2 h-2 rounded-full ${config.dotColor}`} />
        <IconComponent className={`w-3.5 h-3.5 ${status === 'reconnecting' || status === 'synchronizing' ? 'animate-spin' : ''}`} />
        <span>{config.label}</span>
      </div>
    );
  }

  return (
    <div className={`p-4 sm:p-5 rounded-2xl border transition-all ${config.bgColor} shadow-sm`}>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="p-2.5 rounded-xl bg-white/80 dark:bg-slate-900/60 shadow-sm shrink-0 mt-0.5">
            <IconComponent
              className={`w-6 h-6 text-slate-800 dark:text-slate-100 ${
                status === 'reconnecting' || status === 'synchronizing' ? 'animate-spin' : ''
              }`}
            />
          </div>
          <div>
            <div className="flex items-center gap-2.5 flex-wrap">
              <h3 className="text-base font-bold text-slate-900">{config.label}</h3>
              <Badge variant={config.badgeVariant} size="sm">
                {status.toUpperCase().replace('_', ' ')}
              </Badge>
            </div>
            <p className="text-xs text-slate-600 mt-1 max-w-xl">{config.description}</p>
          </div>
        </div>

        {/* Diagnostic Metrics */}
        <div className="flex items-center gap-4 text-xs shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-200/60">
          <div className="bg-white/80 dark:bg-slate-900/50 px-3 py-1.5 rounded-lg border border-slate-200/50 text-center">
            <span className="block text-[10px] text-slate-500 font-bold uppercase tracking-wider">Latency</span>
            <span className="font-mono font-bold text-slate-800">{config.ping}</span>
          </div>
          <div className="bg-white/80 dark:bg-slate-900/50 px-3 py-1.5 rounded-lg border border-slate-200/50 text-center">
            <span className="block text-[10px] text-slate-500 font-bold uppercase tracking-wider">Bandwidth</span>
            <span className="font-mono font-bold text-slate-800">{config.speed}</span>
          </div>
        </div>
      </div>

      {/* Simulated Network Status Selector Controls */}
      {onStatusChange && (
        <div className="mt-4 pt-3 border-t border-slate-200/60 flex flex-wrap items-center gap-2">
          <span className="text-xs font-bold text-slate-600 mr-1">Simulate Network State:</span>
          {(['online', 'offline', 'slow', 'reconnecting', 'synchronizing', 'sync_failed'] as ConnectionStatusType[]).map(
            (st) => (
              <button
                key={st}
                type="button"
                onClick={() => onStatusChange(st)}
                className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all ${
                  status === st
                    ? 'bg-slate-900 text-white shadow-sm ring-1 ring-slate-900'
                    : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
                }`}
              >
                {st === 'online' && '🟢 Online'}
                {st === 'offline' && '🔴 Offline'}
                {st === 'slow' && '🟡 Slow 3G'}
                {st === 'reconnecting' && '🔄 Reconnecting'}
                {st === 'synchronizing' && '⚡ Syncing'}
                {st === 'sync_failed' && '⚠️ Failed'}
              </button>
            )
          )}
        </div>
      )}
    </div>
  );
}
