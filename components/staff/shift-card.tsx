'use client';

import React from 'react';
import { ShiftSchedule } from '@/lib/mock-staff-data';
import { StatusBadge } from './status-badge';
import { RoleBadge } from './role-badge';
import { Clock, Calendar, Users, Building, CheckCircle } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';

interface ShiftCardProps {
  shift: ShiftSchedule;
}

export function ShiftCard({ shift }: ShiftCardProps) {
  const getShiftGradient = (name: string) => {
    switch (name) {
      case 'Morning Shift':
        return 'border-l-4 border-l-amber-500';
      case 'Afternoon Shift':
        return 'border-l-4 border-l-emerald-500';
      case 'Evening Shift':
        return 'border-l-4 border-l-indigo-500';
      case 'Weekend Shift':
        return 'border-l-4 border-l-purple-500';
      default:
        return 'border-l-4 border-l-slate-400';
    }
  };

  return (
    <Card className={`border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm ${getShiftGradient(shift.shiftName)}`}>
      <CardContent className="p-4 sm:p-5 space-y-3">
        {/* Header */}
        <div className="flex items-start justify-between gap-2">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
              {shift.department}
            </span>
            <h3 className="text-base font-black text-slate-900 dark:text-white">
              {shift.shiftName}
            </h3>
          </div>
          <StatusBadge status={shift.status} size="sm" />
        </div>

        {/* Time & Date */}
        <div className="flex items-center gap-3 text-xs bg-slate-50 dark:bg-slate-800/60 p-2.5 rounded-xl border border-slate-200/60 dark:border-slate-700/60 font-medium">
          <div className="flex items-center gap-1.5 text-slate-700 dark:text-slate-300">
            <Clock className="w-3.5 h-3.5 text-emerald-600" />
            <span className="font-mono font-bold">{shift.timeSlot}</span>
          </div>
          <div className="flex items-center gap-1.5 text-slate-500">
            <Calendar className="w-3.5 h-3.5 text-blue-600" />
            <span>{shift.date}</span>
          </div>
        </div>

        {/* Assigned Staff Members */}
        <div className="space-y-2 pt-1">
          <div className="flex items-center justify-between text-xs text-slate-500 font-bold">
            <span className="flex items-center gap-1">
              <Users className="w-3.5 h-3.5 text-slate-400" /> Roster Staff ({shift.assignedStaff.length})
            </span>
          </div>

          <div className="space-y-1.5">
            {shift.assignedStaff.map((staff) => {
              const initials = staff.name
                .split(' ')
                .map((n) => n[0])
                .join('')
                .substring(0, 2)
                .toUpperCase();

              return (
                <div
                  key={staff.id}
                  className="flex items-center justify-between p-2 rounded-lg bg-slate-50/70 dark:bg-slate-800/40 text-xs border border-slate-100 dark:border-slate-800"
                >
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded-full bg-slate-700 text-white font-bold text-[10px] flex items-center justify-center">
                      {initials}
                    </div>
                    <span className="font-extrabold text-slate-900 dark:text-white">{staff.name}</span>
                  </div>
                  <RoleBadge role={staff.role} size="sm" />
                </div>
              );
            })}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
