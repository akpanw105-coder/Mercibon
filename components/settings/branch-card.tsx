'use client';

import React from 'react';
import { BranchDepotInfo } from '@/lib/mock-settings-data';
import { Building2, MapPin, Phone, UserCheck, CheckCircle2 } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';

interface BranchCardProps {
  branch: BranchDepotInfo;
}

export function BranchCard({ branch }: BranchCardProps) {
  return (
    <Card className="border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm hover:shadow-md transition-all">
      <CardContent className="p-4 space-y-3">
        <div className="flex items-start justify-between gap-2">
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950 px-2 py-0.5 rounded">
                {branch.type}
              </span>
              {branch.isMainBranch && (
                <span className="text-[10px] font-bold uppercase tracking-wider text-amber-700 bg-amber-100 dark:bg-amber-950 dark:text-amber-300 px-2 py-0.5 rounded">
                  HQ Depot
                </span>
              )}
            </div>
            <h3 className="text-sm font-extrabold text-slate-900 dark:text-white mt-1">
              {branch.name}
            </h3>
          </div>
          <span className="text-xs font-mono font-bold text-slate-400">{branch.id}</span>
        </div>

        <div className="space-y-1.5 text-xs text-slate-600 dark:text-slate-400 font-medium">
          <div className="flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span className="truncate">{branch.address}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <UserCheck className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span>Manager: <strong className="text-slate-900 dark:text-white">{branch.manager}</strong></span>
          </div>
          <div className="flex items-center gap-1.5">
            <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span className="font-mono">{branch.phone}</span>
          </div>
        </div>

        <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
          <span className="text-[11px] text-slate-400 font-bold">Status:</span>
          <span className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-bold">
            <CheckCircle2 className="w-3.5 h-3.5" /> {branch.status}
          </span>
        </div>
      </CardContent>
    </Card>
  );
}
