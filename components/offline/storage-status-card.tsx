'use client';

import React from 'react';
import { StorageStats } from '@/lib/mock-offline-data';
import { Database, HardDrive, Trash2, RefreshCw, ShieldAlert } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

interface StorageStatusCardProps {
  storageStats: StorageStats;
  onClearCache?: () => void;
  onOptimizeStorage?: () => void;
}

export function StorageStatusCard({
  storageStats,
  onClearCache,
  onOptimizeStorage,
}: StorageStatusCardProps) {
  const percentUsed = Math.round((storageStats.usedMB / storageStats.totalMB) * 100);

  return (
    <Card className="border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">
      <CardHeader className="pb-3 border-b border-slate-100 dark:border-slate-800">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-purple-100 dark:bg-purple-950/50 text-purple-600">
              <Database className="w-5 h-5" />
            </div>
            <div>
              <CardTitle className="text-base font-extrabold text-slate-900 dark:text-white">
                IndexedDB Local Storage
              </CardTitle>
              <CardDescription className="text-xs">
                Browser storage allocations & cached business records
              </CardDescription>
            </div>
          </div>
          <Badge variant="outline" size="md">
            {percentUsed}% Capacity
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="pt-4 space-y-4">
        {/* Main Capacity Usage Bar */}
        <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60 space-y-2">
          <div className="flex justify-between items-baseline text-xs font-bold text-slate-700 dark:text-slate-200">
            <div className="flex items-center gap-1.5">
              <HardDrive className="w-4 h-4 text-purple-600" />
              <span>Storage Allocation</span>
            </div>
            <span className="font-mono text-slate-900 dark:text-white">
              {storageStats.usedMB} MB / {storageStats.totalMB} MB
            </span>
          </div>

          <div className="w-full h-2.5 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
            <div
              className="h-full bg-purple-600 transition-all duration-300"
              style={{ width: `${percentUsed}%` }}
            />
          </div>

          <div className="flex justify-between text-[11px] text-slate-500 font-medium pt-0.5">
            <span>{storageStats.cachedRecordsCount.toLocaleString()} Cached Records</span>
            <span>Pending Queue: {storageStats.pendingQueueSizeMB} MB</span>
          </div>
        </div>

        {/* Category Breakdown */}
        <div className="space-y-2">
          <span className="text-xs font-bold text-slate-600 dark:text-slate-400 block uppercase tracking-wider">
            Storage Breakdown
          </span>
          <div className="space-y-1.5">
            {storageStats.breakdown.map((item, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between text-xs p-2 rounded-lg bg-slate-50/70 dark:bg-slate-800/40 hover:bg-slate-100 dark:hover:bg-slate-800/80 transition-colors"
              >
                <span className="font-medium text-slate-800 dark:text-slate-200 truncate">
                  {item.category}
                </span>
                <div className="flex items-center gap-3 shrink-0 text-slate-500 font-mono text-[11px]">
                  <span>{item.count} items</span>
                  <span className="font-bold text-slate-700 dark:text-slate-300">
                    {item.sizeMB} MB
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-2 border-t border-slate-100 dark:border-slate-800">
          <span className="text-[11px] text-slate-400">
            Last cache cleanup: <strong className="text-slate-600">{storageStats.lastCleanup}</strong>
          </span>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            {onOptimizeStorage && (
              <Button
                variant="outline"
                size="sm"
                onClick={onOptimizeStorage}
                className="flex-1 sm:flex-initial text-xs h-8 font-semibold"
              >
                <RefreshCw className="w-3.5 h-3.5 mr-1 text-purple-600" />
                <span>Compact DB</span>
              </Button>
            )}

            {onClearCache && (
              <Button
                variant="outline"
                size="sm"
                onClick={onClearCache}
                className="flex-1 sm:flex-initial text-xs h-8 font-semibold text-rose-600 border-rose-200 hover:bg-rose-50"
              >
                <Trash2 className="w-3.5 h-3.5 mr-1" />
                <span>Clear Cache</span>
              </Button>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
