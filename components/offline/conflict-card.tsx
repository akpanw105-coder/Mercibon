'use client';

import React, { useState } from 'react';
import { ConflictItem } from '@/lib/mock-offline-data';
import { GitCompare, Check, Laptop, Server, AlertTriangle, ArrowRight, ShieldCheck } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

interface ConflictCardProps {
  conflict: ConflictItem;
  onResolve?: (conflictId: string, choice: 'local' | 'server' | 'merged') => void;
}

export function ConflictCard({ conflict, onResolve }: ConflictCardProps) {
  const [resolvedState, setResolvedState] = useState<'local' | 'server' | 'merged' | null>(
    conflict.resolutionChoice || null
  );

  const handleChoice = (choice: 'local' | 'server' | 'merged') => {
    setResolvedState(choice);
    onResolve?.(conflict.id, choice);
  };

  return (
    <Card className="border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm overflow-hidden">
      <CardHeader className="bg-amber-50/70 dark:bg-amber-950/20 border-b border-amber-200/80 dark:border-amber-800/40 p-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-amber-100 text-amber-800 dark:bg-amber-900/50 dark:text-amber-300">
              <GitCompare className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs font-bold text-slate-500 uppercase">
                  {conflict.id}
                </span>
                <Badge variant="warning">{conflict.conflictType}</Badge>
              </div>
              <CardTitle className="text-base font-extrabold text-slate-900 dark:text-white mt-0.5">
                {conflict.entityName}
              </CardTitle>
            </div>
          </div>

          <div className="text-left sm:text-right">
            <span className="text-[10px] text-slate-500 font-bold uppercase block">
              Conflict Date
            </span>
            <span className="text-xs font-mono font-semibold text-slate-700 dark:text-slate-300">
              {conflict.timestamp}
            </span>
          </div>
        </div>
      </CardHeader>

      <CardContent className="p-4 sm:p-5 space-y-4">
        {/* Comparison Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Local Version Column */}
          <div
            className={`p-4 rounded-xl border transition-all ${
              resolvedState === 'local'
                ? 'bg-emerald-50 border-emerald-500 ring-2 ring-emerald-500'
                : 'bg-slate-50/80 dark:bg-slate-800/50 border-slate-200 dark:border-slate-700'
            }`}
          >
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-700 pb-2 mb-3">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-900 dark:text-white">
                <Laptop className="w-4 h-4 text-blue-600" />
                <span>Local Version ({conflict.deviceLocal})</span>
              </div>
              <span className="text-[10px] text-slate-500">{conflict.localVersion.updatedAt}</span>
            </div>

            <p className="text-xs text-slate-500 mb-2 font-medium">
              Modified by: <strong className="text-slate-800 dark:text-slate-200">{conflict.localVersion.updatedBy}</strong>
            </p>

            <div className="space-y-1.5 font-mono text-xs">
              {Object.entries(conflict.localVersion.fields).map(([k, v]) => (
                <div key={k} className="flex justify-between p-1.5 bg-white dark:bg-slate-900 rounded-lg border border-slate-200/60 dark:border-slate-800">
                  <span className="text-slate-500 font-sans">{k}:</span>
                  <span className="font-bold text-blue-700 dark:text-blue-300">
                    {typeof v === 'number' && k.toLowerCase().includes('price') ? `₦${v.toLocaleString()}` : String(v)}
                  </span>
                </div>
              ))}
            </div>

            <Button
              size="sm"
              variant={resolvedState === 'local' ? 'primary' : 'outline'}
              onClick={() => handleChoice('local')}
              className={`w-full mt-4 text-xs font-bold h-8 ${
                resolvedState === 'local' ? 'bg-emerald-600 hover:bg-emerald-700 text-white' : ''
              }`}
            >
              {resolvedState === 'local' ? (
                <>
                  <Check className="w-3.5 h-3.5 mr-1" /> Selected Local
                </>
              ) : (
                'Keep Local Version'
              )}
            </Button>
          </div>

          {/* Server Version Column */}
          <div
            className={`p-4 rounded-xl border transition-all ${
              resolvedState === 'server'
                ? 'bg-emerald-50 border-emerald-500 ring-2 ring-emerald-500'
                : 'bg-slate-50/80 dark:bg-slate-800/50 border-slate-200 dark:border-slate-700'
            }`}
          >
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-700 pb-2 mb-3">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-900 dark:text-white">
                <Server className="w-4 h-4 text-purple-600" />
                <span>Server Version ({conflict.deviceRemote})</span>
              </div>
              <span className="text-[10px] text-slate-500">{conflict.serverVersion.updatedAt}</span>
            </div>

            <p className="text-xs text-slate-500 mb-2 font-medium">
              Modified by: <strong className="text-slate-800 dark:text-slate-200">{conflict.serverVersion.updatedBy}</strong>
            </p>

            <div className="space-y-1.5 font-mono text-xs">
              {Object.entries(conflict.serverVersion.fields).map(([k, v]) => (
                <div key={k} className="flex justify-between p-1.5 bg-white dark:bg-slate-900 rounded-lg border border-slate-200/60 dark:border-slate-800">
                  <span className="text-slate-500 font-sans">{k}:</span>
                  <span className="font-bold text-purple-700 dark:text-purple-300">
                    {typeof v === 'number' && k.toLowerCase().includes('price') ? `₦${v.toLocaleString()}` : String(v)}
                  </span>
                </div>
              ))}
            </div>

            <Button
              size="sm"
              variant={resolvedState === 'server' ? 'primary' : 'outline'}
              onClick={() => handleChoice('server')}
              className={`w-full mt-4 text-xs font-bold h-8 ${
                resolvedState === 'server' ? 'bg-emerald-600 hover:bg-emerald-700 text-white' : ''
              }`}
            >
              {resolvedState === 'server' ? (
                <>
                  <Check className="w-3.5 h-3.5 mr-1" /> Selected Server
                </>
              ) : (
                'Keep Server Version'
              )}
            </Button>
          </div>
        </div>

        {/* Resolution Control Bar */}
        <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs">
            {resolvedState ? (
              <span className="flex items-center gap-1.5 font-bold text-emerald-600">
                <ShieldCheck className="w-4 h-4" /> Resolution chosen:{' '}
                {resolvedState.toUpperCase()} VERSION
              </span>
            ) : (
              <span className="text-amber-600 font-medium flex items-center gap-1">
                <AlertTriangle className="w-4 h-4" /> Pending manual resolution
              </span>
            )}
          </div>

          <Button
            size="sm"
            variant="outline"
            onClick={() => handleChoice('merged')}
            className={`text-xs h-8 px-4 font-bold ${
              resolvedState === 'merged'
                ? 'bg-purple-600 text-white border-purple-600 hover:bg-purple-700'
                : 'text-purple-700 border-purple-200 hover:bg-purple-50'
            }`}
          >
            {resolvedState === 'merged' ? (
              <>
                <Check className="w-3.5 h-3.5 mr-1" /> Merged Both Changes
              </>
            ) : (
              'Smart Merge Changes'
            )}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
