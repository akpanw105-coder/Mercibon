'use client';

import React from 'react';
import Link from 'next/link';
import { ConnectionStatusType } from '@/lib/mock-offline-data';
import { WifiOff, RefreshCw, AlertCircle, CheckCircle2, ArrowRight, X } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface OfflineBannerProps {
  status: ConnectionStatusType;
  pendingCount: number;
  onSyncNow?: () => void;
  onDismiss?: () => void;
  showDismiss?: boolean;
}

export function OfflineBanner({
  status,
  pendingCount,
  onSyncNow,
  onDismiss,
  showDismiss = false,
}: OfflineBannerProps) {
  if (status === 'online' && pendingCount === 0) {
    return null;
  }

  const isOffline = status === 'offline' || status === 'slow';
  const isSyncing = status === 'synchronizing' || status === 'reconnecting';
  const isFailed = status === 'sync_failed';

  let bannerStyle = 'bg-amber-500 text-slate-950 border-amber-600';
  if (isFailed) {
    bannerStyle = 'bg-rose-600 text-white border-rose-700';
  } else if (isSyncing) {
    bannerStyle = 'bg-blue-600 text-white border-blue-700';
  } else if (isOffline) {
    bannerStyle = 'bg-slate-900 text-slate-100 border-slate-800';
  }

  return (
    <div
      className={`relative w-full px-4 py-3 border-b shadow-md transition-all ${bannerStyle} flex items-center justify-between gap-4 text-xs sm:text-sm font-medium z-20`}
    >
      <div className="flex items-center gap-3 min-w-0">
        <div className="p-1.5 rounded-lg bg-black/10 dark:bg-white/10 shrink-0">
          {isSyncing && <RefreshCw className="w-4 h-4 animate-spin" />}
          {isOffline && <WifiOff className="w-4 h-4 text-amber-400" />}
          {isFailed && <AlertCircle className="w-4 h-4 text-rose-200" />}
          {status === 'online' && pendingCount > 0 && <CheckCircle2 className="w-4 h-4 text-emerald-400" />}
        </div>

        <div className="truncate">
          {isOffline && (
            <span>
              <strong className="font-bold text-white">Offline Mode Active.</strong> Transactions will save locally to IndexedDB queue.
            </span>
          )}
          {isSyncing && (
            <span>
              <strong className="font-bold text-white">Synchronizing with Server...</strong> Uploading {pendingCount} queued business transactions.
            </span>
          )}
          {isFailed && (
            <span>
              <strong className="font-bold text-white">Sync Encountered Errors.</strong> {pendingCount} records remaining in queue. Check conflict resolution.
            </span>
          )}
          {status === 'online' && pendingCount > 0 && (
            <span>
              <strong className="font-bold text-emerald-300">Back Online!</strong> You have {pendingCount} unsynchronized offline records pending upload.
            </span>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        {pendingCount > 0 && (
          <Link
            href="/offline/sync"
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.2 rounded-lg bg-white/15 hover:bg-white/25 text-white text-xs font-bold transition-colors"
          >
            <span>View Queue ({pendingCount})</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        )}

        {onSyncNow && (
          <Button
            size="sm"
            onClick={onSyncNow}
            disabled={isSyncing}
            className="bg-white text-slate-900 hover:bg-slate-100 font-bold text-xs h-8 px-3"
          >
            {isSyncing ? (
              <>
                <RefreshCw className="w-3.5 h-3.5 mr-1.5 animate-spin text-blue-600" />
                <span>Syncing...</span>
              </>
            ) : (
              <span>Sync Now</span>
            )}
          </Button>
        )}

        {showDismiss && onDismiss && (
          <button
            onClick={onDismiss}
            className="p-1 hover:bg-white/20 rounded-lg transition-colors text-white/80 hover:text-white"
            aria-label="Dismiss offline banner"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
}
