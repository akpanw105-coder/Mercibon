'use client';

import React from 'react';
import { ActiveSession } from '@/lib/mock-settings-data';
import { Laptop, Smartphone, ShieldAlert, LogOut, MapPin, Globe } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface DeviceSessionCardProps {
  session: ActiveSession;
  onRevoke: (id: string) => void;
}

export function DeviceSessionCard({ session, onRevoke }: DeviceSessionCardProps) {
  return (
    <div className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
      <div className="flex items-start gap-3">
        <div className="p-3 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 shrink-0">
          {session.device.toLowerCase().includes('ipad') || session.device.toLowerCase().includes('mobile') ? (
            <Smartphone className="w-5 h-5 text-indigo-600" />
          ) : (
            <Laptop className="w-5 h-5 text-emerald-600" />
          )}
        </div>

        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <h4 className="text-xs font-extrabold text-slate-900 dark:text-white">
              {session.device}
            </h4>
            {session.isCurrent && (
              <span className="text-[10px] font-mono font-bold text-emerald-700 bg-emerald-100 dark:bg-emerald-950 dark:text-emerald-300 px-2 py-0.5 rounded">
                This Device
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-500 font-medium">
            <span className="font-mono">{session.browser}</span>
            <span className="flex items-center gap-1">
              <Globe className="w-3 h-3 text-slate-400" /> {session.ipAddress}
            </span>
            <span className="flex items-center gap-1">
              <MapPin className="w-3 h-3 text-slate-400" /> {session.location}
            </span>
          </div>

          <p className="text-[10px] text-slate-400 font-mono">Last Activity: {session.lastActive}</p>
        </div>
      </div>

      {!session.isCurrent && (
        <Button
          size="sm"
          variant="outline"
          onClick={() => onRevoke(session.id)}
          className="text-xs font-bold text-rose-600 hover:bg-rose-50 border-rose-200 dark:border-rose-900 h-8 shrink-0"
        >
          <LogOut className="w-3.5 h-3.5 mr-1" /> Terminate Session
        </Button>
      )}
    </div>
  );
}
