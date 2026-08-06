'use client';

import React from 'react';
import { Clock, ArrowUpRight, ArrowDownLeft, CheckCircle2, AlertCircle } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

interface LastSyncCardProps {
  timestamp: string;
  triggeredBy: string;
  durationSeconds: number;
  recordsUploaded: number;
  recordsDownloaded: number;
  status: 'Success' | 'Failed' | 'Partial';
  summary?: string;
}

export function LastSyncCard({
  timestamp,
  triggeredBy,
  durationSeconds,
  recordsUploaded,
  recordsDownloaded,
  status,
  summary = 'All local transactions synchronized with central cloud server.',
}: LastSyncCardProps) {
  return (
    <Card className="border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">
      <CardContent className="p-4 sm:p-5 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-slate-400" />
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Last Sync Summary
            </span>
          </div>
          <Badge
            variant={status === 'Success' ? 'success' : status === 'Partial' ? 'warning' : 'danger'}
            size="sm"
          >
            {status}
          </Badge>
        </div>

        <div>
          <h4 className="text-sm font-bold text-slate-900 dark:text-white">{timestamp}</h4>
          <p className="text-xs text-slate-500 mt-0.5">
            Triggered by: <span className="font-semibold text-slate-700 dark:text-slate-300">{triggeredBy}</span> ({durationSeconds}s duration)
          </p>
        </div>

        <p className="text-xs text-slate-600 dark:text-slate-400 bg-slate-50 dark:bg-slate-800/60 p-2.5 rounded-lg border border-slate-200/60 dark:border-slate-700/60">
          {summary}
        </p>

        <div className="grid grid-cols-2 gap-2 pt-1">
          <div className="flex items-center gap-2 p-2 rounded-lg bg-emerald-50 dark:bg-emerald-950/30 text-emerald-800 dark:text-emerald-300 text-xs">
            <ArrowUpRight className="w-4 h-4 text-emerald-600" />
            <div>
              <span className="text-[10px] text-emerald-600 dark:text-emerald-400 uppercase font-bold block">
                Uploaded
              </span>
              <span className="font-bold">{recordsUploaded} Records</span>
            </div>
          </div>

          <div className="flex items-center gap-2 p-2 rounded-lg bg-blue-50 dark:bg-blue-950/30 text-blue-800 dark:text-blue-300 text-xs">
            <ArrowDownLeft className="w-4 h-4 text-blue-600" />
            <div>
              <span className="text-[10px] text-blue-600 dark:text-blue-400 uppercase font-bold block">
                Downloaded
              </span>
              <span className="font-bold">{recordsDownloaded} Records</span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
