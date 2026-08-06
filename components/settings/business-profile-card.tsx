'use client';

import React from 'react';
import { BusinessConfig } from '@/lib/mock-settings-data';
import { Building2, MapPin, Phone, Mail, Globe, ShieldCheck, CreditCard } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';

interface BusinessProfileCardProps {
  config: BusinessConfig;
}

export function BusinessProfileCard({ config }: BusinessProfileCardProps) {
  return (
    <Card className="border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm overflow-hidden">
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white p-4 sm:p-6 space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-mono font-bold uppercase text-emerald-400 bg-emerald-950/80 px-2.5 py-0.5 rounded-full border border-emerald-800">
            Registered Business Entity
          </span>
          <span className="text-xs font-mono font-bold text-slate-300">{config.rcNumber}</span>
        </div>

        <div>
          <h2 className="text-xl font-black tracking-tight">{config.name}</h2>
          <p className="text-xs text-slate-300 font-medium">{config.tagline}</p>
        </div>

        <div className="pt-2 flex flex-wrap gap-4 text-xs text-slate-300 border-t border-slate-800 font-medium">
          <div className="flex items-center gap-1.5">
            <Building2 className="w-3.5 h-3.5 text-emerald-400" />
            <span>Owner: <strong className="text-white font-extrabold">{config.ownerName}</strong></span>
          </div>
          <div className="flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-amber-400" />
            <span>{config.city}, {config.state}</span>
          </div>
        </div>
      </div>

      <CardContent className="p-5 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
          <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 space-y-0.5">
            <span className="text-[10px] font-bold text-slate-400 uppercase block">Main Phone</span>
            <span className="font-extrabold text-slate-900 dark:text-white font-mono">{config.phone}</span>
          </div>

          <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 space-y-0.5">
            <span className="text-[10px] font-bold text-slate-400 uppercase block">Email Address</span>
            <span className="font-extrabold text-slate-900 dark:text-white truncate block">{config.email}</span>
          </div>

          <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 space-y-0.5">
            <span className="text-[10px] font-bold text-slate-400 uppercase block">TIN Tax ID</span>
            <span className="font-extrabold text-slate-900 dark:text-white font-mono">{config.tinNumber}</span>
          </div>
        </div>

        <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900 text-xs text-amber-900 dark:text-amber-300 font-medium flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CreditCard className="w-4 h-4 text-amber-600 shrink-0" />
            <span>VAT Rate Configuration: <strong>{config.taxRate}%</strong> ({config.vatEnabled ? 'Active in POS' : 'Disabled'})</span>
          </div>
          <span className="font-mono text-[10px] font-bold bg-amber-200 dark:bg-amber-900 px-2 py-0.5 rounded text-amber-900 dark:text-amber-100">
            {config.currencyCode} ({config.currencySymbol})
          </span>
        </div>
      </CardContent>
    </Card>
  );
}
