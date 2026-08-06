'use client';

import React from 'react';
import { StaffMember } from '@/lib/mock-staff-data';
import { Award, CheckCircle2, TrendingUp, Clock, PackageCheck, Star } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface StaffPerformanceCardProps {
  staff: StaffMember;
}

export function StaffPerformanceCard({ staff }: StaffPerformanceCardProps) {
  const { performanceScore, attendanceStats } = staff;

  return (
    <Card className="border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">
      <CardHeader className="pb-2 border-b border-slate-100 dark:border-slate-800">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <Award className="w-4 h-4 text-amber-500" />
            Performance & KPI Summary
          </CardTitle>
          <div className="flex items-center gap-1 bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 px-2.5 py-1 rounded-lg border border-amber-200 dark:border-amber-800 text-xs font-black">
            <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-500" />
            <span>{performanceScore.overallRating.toFixed(1)} / 5.0</span>
          </div>
        </div>
      </CardHeader>

      <CardContent className="pt-4 space-y-4">
        <div className="grid grid-cols-2 gap-3 text-xs">
          {/* Sales Performance */}
          <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-100 dark:border-slate-800 space-y-1">
            <div className="flex items-center gap-1.5 text-slate-500 font-bold">
              <TrendingUp className="w-3.5 h-3.5 text-emerald-600" />
              <span>Sales Performance</span>
            </div>
            <p className="text-base font-black text-slate-900 dark:text-white font-mono">
              {performanceScore.salesVolume > 0
                ? `₦${performanceScore.salesVolume.toLocaleString()}`
                : 'N/A (Non-Sales)'}
            </p>
          </div>

          {/* Attendance Rate */}
          <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-100 dark:border-slate-800 space-y-1">
            <div className="flex items-center gap-1.5 text-slate-500 font-bold">
              <Clock className="w-3.5 h-3.5 text-blue-600" />
              <span>Attendance Rate</span>
            </div>
            <p className="text-base font-black text-emerald-600 dark:text-emerald-400 font-mono">
              {attendanceStats.attendanceRate}%
            </p>
          </div>

          {/* Inventory Accuracy */}
          <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-100 dark:border-slate-800 space-y-1">
            <div className="flex items-center gap-1.5 text-slate-500 font-bold">
              <PackageCheck className="w-3.5 h-3.5 text-purple-600" />
              <span>Inventory Accuracy</span>
            </div>
            <p className="text-base font-black text-purple-700 dark:text-purple-300 font-mono">
              {performanceScore.inventoryAccuracy}%
            </p>
          </div>

          {/* Tasks Completed */}
          <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-100 dark:border-slate-800 space-y-1">
            <div className="flex items-center gap-1.5 text-slate-500 font-bold">
              <CheckCircle2 className="w-3.5 h-3.5 text-teal-600" />
              <span>Tasks Completed</span>
            </div>
            <p className="text-base font-black text-slate-900 dark:text-white font-mono">
              {performanceScore.tasksCompleted}
            </p>
          </div>
        </div>

        <div className="flex items-center justify-between text-xs pt-2 border-t border-slate-100 dark:border-slate-800 text-slate-500 font-medium">
          <span>Last Active:</span>
          <span className="font-bold text-slate-800 dark:text-slate-200">{performanceScore.lastActive}</span>
        </div>
      </CardContent>
    </Card>
  );
}
