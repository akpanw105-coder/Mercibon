'use client';

import React from 'react';
import { BackupHistoryItem } from '@/lib/mock-settings-data';
import { Database, Download, CheckCircle2, HardDrive, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface BackupCardProps {
  item: BackupHistoryItem;
  onRestore: (id: string) => void;
}

export function BackupCard({ item, onRestore }: BackupCardProps) {
  return (
    <div className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
      <div className="flex items-center gap-3">
        <div className="p-2.5 rounded-xl bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
          <Database className="w-5 h-5" />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <span className="font-mono font-extrabold text-slate-900 dark:text-white">{item.id}</span>
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded">
              {item.type}
            </span>
          </div>
          <p className="text-[11px] text-slate-500 font-medium">{item.date}</p>
          <div className="flex items-center gap-3 text-[10px] text-slate-400 font-mono mt-0.5">
            <span>Size: <strong>{item.size}</strong></span>
            <span>Records: <strong>{item.recordsCount.toLocaleString()} items</strong></span>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
        <Button
          size="sm"
          variant="outline"
          onClick={() => alert(`Mock file download triggered for ${item.id}`)}
          className="text-xs font-bold h-8"
        >
          <Download className="w-3.5 h-3.5 mr-1" /> Export File
        </Button>

        <Button
          size="sm"
          onClick={() => onRestore(item.id)}
          className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs h-8"
        >
          <RefreshCw className="w-3.5 h-3.5 mr-1" /> Restore DB
        </Button>
      </div>
    </div>
  );
}
