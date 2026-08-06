'use client';

import React from 'react';
import { RefreshCw, CheckCircle2, AlertTriangle, XCircle } from 'lucide-react';
import { Progress } from '@/components/ui/progress';
import { Button } from '@/components/ui/button';

interface SyncProgressProps {
  currentStep: number;
  totalSteps: number;
  stepName: string;
  progressPercent: number;
  recordsProcessed: number;
  totalRecords: number;
  onCancel?: () => void;
}

export function SyncProgress({
  currentStep = 2,
  totalSteps = 4,
  stepName = 'Uploading Outbound Sales Queue...',
  progressPercent = 45,
  recordsProcessed = 6,
  totalRecords = 14,
  onCancel,
}: SyncProgressProps) {
  return (
    <div className="p-4 sm:p-5 rounded-2xl bg-blue-50/80 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800 shadow-sm space-y-3">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-blue-600 text-white shadow-sm">
            <RefreshCw className="w-5 h-5 animate-spin" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-slate-900 dark:text-white">
              Synchronization In Progress
            </h4>
            <p className="text-xs text-blue-700 dark:text-blue-300 font-medium">
              Step {currentStep} of {totalSteps}: {stepName}
            </p>
          </div>
        </div>

        {onCancel && (
          <Button
            variant="ghost"
            size="sm"
            onClick={onCancel}
            className="text-xs text-rose-600 hover:text-rose-700 hover:bg-rose-50"
          >
            Cancel
          </Button>
        )}
      </div>

      <div className="space-y-1.5">
        <div className="flex justify-between text-xs font-semibold text-slate-700 dark:text-slate-300">
          <span>Processed {recordsProcessed} of {totalRecords} Records</span>
          <span className="font-mono text-blue-600 font-bold">{progressPercent}%</span>
        </div>
        <Progress value={progressPercent} className="h-2.5 bg-blue-200 dark:bg-blue-900" />
      </div>

      <div className="flex items-center justify-between text-[11px] text-slate-500 font-medium pt-1">
        <span>Processing module mutations sequentially</span>
        <span>Est. ~3 sec remaining</span>
      </div>
    </div>
  );
}
