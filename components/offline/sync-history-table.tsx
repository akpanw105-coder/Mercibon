'use client';

import React from 'react';
import { SyncHistoryLog } from '@/lib/mock-offline-data';
import { CheckCircle2, AlertCircle, Clock, ArrowUpRight, ArrowDownLeft, Zap } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

interface SyncHistoryTableProps {
  logs: SyncHistoryLog[];
}

export function SyncHistoryTable({ logs }: SyncHistoryTableProps) {
  const getStatusBadge = (status: SyncHistoryLog['status']) => {
    switch (status) {
      case 'Success':
        return <Badge variant="success">Success</Badge>;
      case 'Partial':
        return <Badge variant="warning">Partial</Badge>;
      case 'Failed':
        return <Badge variant="danger">Failed</Badge>;
    }
  };

  const getTypeBadge = (type: SyncHistoryLog['type']) => {
    switch (type) {
      case 'Automatic':
        return <Badge variant="info">Automatic</Badge>;
      case 'Manual':
        return <Badge variant="neutral">Manual</Badge>;
      case 'Scheduled':
        return <Badge variant="outline">Scheduled</Badge>;
    }
  };

  return (
    <div className="space-y-4">
      {/* Desktop Table View */}
      <div className="hidden md:block bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-600 dark:text-slate-300">
            <thead className="bg-slate-50 dark:bg-slate-800/70 border-b border-slate-200 dark:border-slate-800 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
              <tr>
                <th className="px-4 py-3">Log ID</th>
                <th className="px-4 py-3">Timestamp & Duration</th>
                <th className="px-4 py-3">Sync Type & Initiator</th>
                <th className="px-4 py-3">Records Transferred</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 max-w-xs">Execution Summary</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-medium">
              {logs.map((log) => (
                <tr
                  key={log.id}
                  className="hover:bg-slate-50/80 dark:hover:bg-slate-800/50 transition-colors"
                >
                  <td className="px-4 py-3 font-mono font-bold text-slate-900 dark:text-white">
                    {log.id}
                  </td>

                  <td className="px-4 py-3">
                    <span className="text-slate-800 dark:text-slate-200 block font-semibold">
                      {log.timestamp}
                    </span>
                    <span className="text-[10px] text-slate-400 font-mono">
                      ⏱️ {log.durationSeconds}s duration
                    </span>
                  </td>

                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2 mb-1">
                      {getTypeBadge(log.type)}
                    </div>
                    <span className="text-xs text-slate-700 dark:text-slate-300 font-medium">
                      {log.triggeredBy}
                    </span>
                  </td>

                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3 text-xs">
                      <span className="flex items-center gap-1 text-emerald-600 font-bold" title="Uploaded">
                        <ArrowUpRight className="w-3.5 h-3.5" />
                        {log.recordsUploaded}
                      </span>
                      <span className="flex items-center gap-1 text-blue-600 font-bold" title="Downloaded">
                        <ArrowDownLeft className="w-3.5 h-3.5" />
                        {log.recordsDownloaded}
                      </span>
                    </div>
                  </td>

                  <td className="px-4 py-3">{getStatusBadge(log.status)}</td>

                  <td className="px-4 py-3 max-w-xs">
                    <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2">
                      {log.summary}
                    </p>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Mobile Card View */}
      <div className="md:hidden space-y-3">
        {logs.map((log) => (
          <div
            key={log.id}
            className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-2.5"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs font-bold text-slate-900 dark:text-white">
                  {log.id}
                </span>
                {getTypeBadge(log.type)}
              </div>
              {getStatusBadge(log.status)}
            </div>

            <div>
              <p className="text-xs font-bold text-slate-900 dark:text-white">{log.timestamp}</p>
              <p className="text-[11px] text-slate-500">
                Triggered by: {log.triggeredBy} ({log.durationSeconds}s)
              </p>
            </div>

            <p className="text-xs text-slate-600 dark:text-slate-400 bg-slate-50 dark:bg-slate-800 p-2.5 rounded-lg border border-slate-100">
              {log.summary}
            </p>

            <div className="flex items-center justify-between text-xs pt-1 border-t border-slate-100">
              <span className="text-slate-500">Data Movement:</span>
              <div className="flex items-center gap-3 font-mono font-bold">
                <span className="text-emerald-600 flex items-center gap-1">
                  <ArrowUpRight className="w-3.5 h-3.5" /> {log.recordsUploaded} Up
                </span>
                <span className="text-blue-600 flex items-center gap-1">
                  <ArrowDownLeft className="w-3.5 h-3.5" /> {log.recordsDownloaded} Down
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
