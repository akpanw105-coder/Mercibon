'use client';

import React from 'react';
import { mockKeyboardShortcuts, KeyboardShortcutItem } from '@/lib/mock-settings-data';
import { Command, Keyboard } from 'lucide-react';

export function KeyboardShortcutsCard() {
  return (
    <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
      <div className="flex items-center gap-2">
        <Keyboard className="w-5 h-5 text-emerald-600" />
        <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
          System Keyboard Shortcuts
        </h3>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
        {mockKeyboardShortcuts.map((sc, i) => (
          <div
            key={i}
            className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2"
          >
            <span className="text-slate-700 dark:text-slate-300 font-medium">{sc.description}</span>
            <span className="font-mono font-bold bg-slate-200 dark:bg-slate-700 text-slate-900 dark:text-white px-2 py-1 rounded text-[11px] shrink-0 border border-slate-300 dark:border-slate-600">
              {sc.keyCombo}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
