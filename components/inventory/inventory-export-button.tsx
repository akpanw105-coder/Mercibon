'use client';

import React, { useState } from 'react';
import { Download, ChevronDown, Loader2, X } from 'lucide-react';
import { exportInventoryData } from '@/lib/inventory-actions';
import type { InventoryExportKind } from '@/lib/inventory-intelligence';

const EXPORT_OPTIONS: { kind: InventoryExportKind; label: string }[] = [
  { kind: 'inventory-list', label: 'Inventory List' },
  { kind: 'movements', label: 'Stock Movements' },
  { kind: 'low-stock', label: 'Low Stock Items' },
  { kind: 'out-of-stock', label: 'Out of Stock Items' },
  { kind: 'expiring', label: 'Expiring Batches' },
];

/** Dropdown that exports the five inventory CSV reports via server actions. */
export function InventoryExportButton() {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState<InventoryExportKind | null>(null);
  const [error, setError] = useState('');

  const runExport = (kind: InventoryExportKind) => {
    setOpen(false);
    setError('');
    setBusy(kind);
    exportInventoryData(kind)
      .then((result) => {
        if (result.error) {
          setError(result.error.message);
          return;
        }
        const blob = new Blob([result.data.csv], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const anchor = document.createElement('a');
        anchor.href = url;
        anchor.download = result.data.filename;
        anchor.click();
        URL.revokeObjectURL(url);
      })
      .catch(() => setError('Export failed. Please try again.'))
      .finally(() => setBusy(null));
  };

  return (
    <div className="relative">
      {error && (
        <div className="absolute right-0 bottom-full mb-2 w-72 bg-rose-50 border border-rose-200 text-rose-800 rounded-xl px-3 py-2 text-[11px] font-bold flex items-start justify-between gap-2 shadow-sm z-30">
          <span>{error}</span>
          <button
            type="button"
            onClick={() => setError('')}
            className="p-0.5 text-rose-400 hover:text-rose-700 shrink-0"
            title="Dismiss"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen((current) => !current)}
        disabled={busy !== null}
        className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-bold transition-colors flex items-center gap-1.5 disabled:opacity-40 disabled:cursor-not-allowed"
      >
        {busy ? (
          <Loader2 className="w-3.5 h-3.5 animate-spin" />
        ) : (
          <Download className="w-3.5 h-3.5" />
        )}
        <span>{busy ? 'Exporting…' : 'Export CSV'}</span>
        {busy === null && <ChevronDown className="w-3.5 h-3.5" />}
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
          <div className="absolute right-0 mt-2 w-60 z-20 bg-white rounded-2xl border border-slate-200/80 shadow-lg p-1.5">
            {EXPORT_OPTIONS.map((option) => (
              <button
                key={option.kind}
                type="button"
                onClick={() => runExport(option.kind)}
                className="w-full text-left px-3 py-2 rounded-xl text-xs font-semibold text-slate-700 hover:bg-slate-100 hover:text-slate-900 transition-colors"
              >
                {option.label}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
