'use client';

import React from 'react';
import { RefreshCw, CheckCircle2, ShieldCheck, Zap, AlertTriangle, Play, Pause } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

interface SyncStatusCardProps {
  healthScore?: number;
  autoSyncEnabled: boolean;
  onToggleAutoSync?: () => void;
  onSyncNow?: () => void;
  isSyncing?: boolean;
  pendingCount: number;
  lastSyncTime: string;
}

export function SyncStatusCard({
  healthScore = 98,
  autoSyncEnabled,
  onToggleAutoSync,
  onSyncNow,
  isSyncing = false,
  pendingCount,
  lastSyncTime,
}: SyncStatusCardProps) {
  return (
    <Card className="border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">
      <CardHeader className="pb-3 border-b border-slate-100 dark:border-slate-800">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-emerald-100 dark:bg-emerald-950/50 text-emerald-600">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <CardTitle className="text-base font-extrabold text-slate-900 dark:text-white">
                Sync Engine Health
              </CardTitle>
              <CardDescription className="text-xs">
                Real-time queue processor & server sync status
              </CardDescription>
            </div>
          </div>
          <Badge
            variant={healthScore >= 90 ? 'success' : healthScore >= 70 ? 'warning' : 'danger'}
            size="md"
          >
            {healthScore}% Healthy
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="pt-4 space-y-4">
        {/* Metric Rows */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
              Auto Sync Status
            </span>
            <div className="flex items-center gap-1.5 mt-1">
              <span
                className={`w-2 h-2 rounded-full ${
                  autoSyncEnabled ? 'bg-emerald-500 animate-pulse' : 'bg-slate-400'
                }`}
              />
              <span className="text-xs font-bold text-slate-900 dark:text-white">
                {autoSyncEnabled ? 'Active (5 min)' : 'Paused'}
              </span>
            </div>
          </div>

          <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
              Pending Queue
            </span>
            <div className="flex items-center gap-1.5 mt-1">
              <span className="text-xs font-bold text-slate-900 dark:text-white">
                {pendingCount} Records
              </span>
              {pendingCount > 0 && (
                <span className="text-[10px] font-extrabold bg-amber-100 text-amber-800 px-1.5 py-0.2 rounded-md">
                  Unsynced
                </span>
              )}
            </div>
          </div>

          <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60 col-span-2 sm:col-span-1">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
              Last Successful Sync
            </span>
            <span className="text-xs font-semibold text-slate-800 dark:text-slate-200 truncate block mt-1">
              {lastSyncTime}
            </span>
          </div>
        </div>

        {/* Action Controls */}
        <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <Zap className="w-4 h-4 text-emerald-500" />
            <span>IndexedDB Outbound Queue Ready</span>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            {onToggleAutoSync && (
              <Button
                variant="outline"
                size="sm"
                onClick={onToggleAutoSync}
                className="flex-1 sm:flex-initial text-xs h-9 font-semibold"
              >
                {autoSyncEnabled ? (
                  <>
                    <Pause className="w-3.5 h-3.5 mr-1.5 text-amber-600" />
                    <span>Pause Auto Sync</span>
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5 mr-1.5 text-emerald-600" />
                    <span>Enable Auto Sync</span>
                  </>
                )}
              </Button>
            )}

            {onSyncNow && (
              <Button
                variant="primary"
                size="sm"
                onClick={onSyncNow}
                disabled={isSyncing}
                className="flex-1 sm:flex-initial text-xs h-9 font-bold bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm"
              >
                <RefreshCw
                  className={`w-3.5 h-3.5 mr-1.5 ${isSyncing ? 'animate-spin' : ''}`}
                />
                <span>{isSyncing ? 'Synchronizing...' : 'Force Sync Now'}</span>
              </Button>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
