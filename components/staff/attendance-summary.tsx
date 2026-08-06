'use client';

import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { UserCheck, Clock, UserX, Calendar, Percent } from 'lucide-react';
import { AttendanceRecord } from '@/lib/mock-staff-data';

interface AttendanceSummaryProps {
  records: AttendanceRecord[];
}

export function AttendanceSummary({ records }: AttendanceSummaryProps) {
  const presentCount = records.filter((r) => r.status === 'Present').length;
  const lateCount = records.filter((r) => r.status === 'Late').length;
  const absentCount = records.filter((r) => r.status === 'Absent').length;
  const leaveCount = records.filter((r) => r.status === 'On Leave').length;
  const total = records.length;

  const attendanceRate = total > 0 ? (((presentCount + lateCount) / total) * 100).toFixed(1) : '100';

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
      {/* Attendance % */}
      <Card className="border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">
        <CardContent className="p-4 space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-500 uppercase">Attendance Rate</span>
            <div className="p-1.5 rounded-lg bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
              <Percent className="w-4 h-4" />
            </div>
          </div>
          <p className="text-xl font-black text-emerald-600 dark:text-emerald-400 font-mono">
            {attendanceRate}%
          </p>
          <p className="text-[10px] text-slate-400 font-medium">Daily compliance target</p>
        </CardContent>
      </Card>

      {/* Present */}
      <Card className="border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">
        <CardContent className="p-4 space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-500 uppercase">Present On Duty</span>
            <div className="p-1.5 rounded-lg bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
              <UserCheck className="w-4 h-4" />
            </div>
          </div>
          <p className="text-xl font-black text-slate-900 dark:text-white font-mono">{presentCount}</p>
          <p className="text-[10px] text-slate-400 font-medium">Punctual clock-ins</p>
        </CardContent>
      </Card>

      {/* Late */}
      <Card className="border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">
        <CardContent className="p-4 space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-500 uppercase">Late Arrivals</span>
            <div className="p-1.5 rounded-lg bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <p className="text-xl font-black text-amber-600 font-mono">{lateCount}</p>
          <p className="text-[10px] text-slate-400 font-medium">Arrival after 08:00 AM</p>
        </CardContent>
      </Card>

      {/* Absent */}
      <Card className="border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">
        <CardContent className="p-4 space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-500 uppercase">Unexcused Absences</span>
            <div className="p-1.5 rounded-lg bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300">
              <UserX className="w-4 h-4" />
            </div>
          </div>
          <p className="text-xl font-black text-rose-600 font-mono">{absentCount}</p>
          <p className="text-[10px] text-slate-400 font-medium">No clock-in record</p>
        </CardContent>
      </Card>

      {/* On Leave */}
      <Card className="border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm col-span-2 sm:col-span-1">
        <CardContent className="p-4 space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-500 uppercase">Approved Leave</span>
            <div className="p-1.5 rounded-lg bg-blue-100 text-blue-800 dark:bg-blue-950/60 dark:text-blue-300">
              <Calendar className="w-4 h-4" />
            </div>
          </div>
          <p className="text-xl font-black text-blue-600 font-mono">{leaveCount}</p>
          <p className="text-[10px] text-slate-400 font-medium">Formal leave request</p>
        </CardContent>
      </Card>
    </div>
  );
}
