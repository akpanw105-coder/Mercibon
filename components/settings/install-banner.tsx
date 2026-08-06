'use client';

import React, { useState } from 'react';
import { Smartphone, Download, Check, X } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function InstallBanner() {
  const [installed, setInstalled] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  if (dismissed) return null;

  return (
    <div className="bg-gradient-to-r from-emerald-900 via-slate-900 to-indigo-950 text-white p-4 rounded-2xl shadow-md border border-emerald-800 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
      <div className="flex items-center gap-3">
        <div className="p-2.5 rounded-xl bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 shrink-0">
          <Smartphone className="w-5 h-5" />
        </div>
        <div>
          <h3 className="font-extrabold text-sm">Install Mercibon RBMS App</h3>
          <p className="text-slate-300 text-[11px]">
            Add Mercibon RBMS to your tablet or desktop homescreen for instant offline POS cashier access.
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        {!installed ? (
          <Button
            size="sm"
            onClick={() => setInstalled(true)}
            className="bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-extrabold text-xs h-8"
          >
            <Download className="w-3.5 h-3.5 mr-1" /> Install App
          </Button>
        ) : (
          <span className="flex items-center gap-1 font-extrabold text-emerald-400 bg-emerald-950 px-3 py-1 rounded-lg border border-emerald-800 text-[11px]">
            <Check className="w-3.5 h-3.5" /> Installed on Device
          </span>
        )}

        <Button
          size="sm"
          variant="ghost"
          onClick={() => setDismissed(true)}
          className="text-slate-400 hover:text-white h-8 w-8 p-0"
        >
          <X className="w-4 h-4" />
        </Button>
      </div>
    </div>
  );
}
