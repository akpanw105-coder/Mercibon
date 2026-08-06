'use client';

import React from 'react';
import { Sun, Moon, Laptop, Check } from 'lucide-react';

interface ThemePreviewProps {
  currentTheme: 'light' | 'dark' | 'system';
  onSelectTheme: (theme: 'light' | 'dark' | 'system') => void;
}

export function ThemePreview({ currentTheme, onSelectTheme }: ThemePreviewProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
      {/* Light Theme */}
      <button
        onClick={() => onSelectTheme('light')}
        className={`p-4 rounded-2xl border text-left space-y-3 transition-all ${
          currentTheme === 'light'
            ? 'border-emerald-600 bg-emerald-50/30 dark:bg-emerald-950/20 ring-2 ring-emerald-500/20'
            : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900'
        }`}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sun className="w-4 h-4 text-amber-500" />
            <span className="text-xs font-extrabold text-slate-900 dark:text-white">Light Mode</span>
          </div>
          {currentTheme === 'light' && <Check className="w-4 h-4 text-emerald-600" />}
        </div>
        <div className="p-3 bg-slate-100 rounded-xl border border-slate-200 space-y-1.5">
          <div className="w-16 h-2 bg-slate-300 rounded" />
          <div className="w-full h-1.5 bg-slate-200 rounded" />
          <div className="w-3/4 h-1.5 bg-slate-200 rounded" />
        </div>
      </button>

      {/* Dark Theme */}
      <button
        onClick={() => onSelectTheme('dark')}
        className={`p-4 rounded-2xl border text-left space-y-3 transition-all ${
          currentTheme === 'dark'
            ? 'border-emerald-600 bg-emerald-50/30 dark:bg-emerald-950/20 ring-2 ring-emerald-500/20'
            : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900'
        }`}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Moon className="w-4 h-4 text-indigo-400" />
            <span className="text-xs font-extrabold text-slate-900 dark:text-white">Dark Mode</span>
          </div>
          {currentTheme === 'dark' && <Check className="w-4 h-4 text-emerald-600" />}
        </div>
        <div className="p-3 bg-slate-900 rounded-xl border border-slate-800 space-y-1.5">
          <div className="w-16 h-2 bg-slate-700 rounded" />
          <div className="w-full h-1.5 bg-slate-800 rounded" />
          <div className="w-3/4 h-1.5 bg-slate-800 rounded" />
        </div>
      </button>

      {/* System Theme */}
      <button
        onClick={() => onSelectTheme('system')}
        className={`p-4 rounded-2xl border text-left space-y-3 transition-all ${
          currentTheme === 'system'
            ? 'border-emerald-600 bg-emerald-50/30 dark:bg-emerald-950/20 ring-2 ring-emerald-500/20'
            : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900'
        }`}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Laptop className="w-4 h-4 text-emerald-600" />
            <span className="text-xs font-extrabold text-slate-900 dark:text-white">System Preference</span>
          </div>
          {currentTheme === 'system' && <Check className="w-4 h-4 text-emerald-600" />}
        </div>
        <div className="p-3 bg-gradient-to-r from-slate-100 to-slate-900 rounded-xl border border-slate-300 space-y-1.5">
          <div className="w-16 h-2 bg-emerald-500 rounded" />
          <div className="w-full h-1.5 bg-slate-400/40 rounded" />
          <div className="w-3/4 h-1.5 bg-slate-400/40 rounded" />
        </div>
      </button>
    </div>
  );
}
