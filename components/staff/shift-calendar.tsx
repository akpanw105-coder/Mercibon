'use client';

import React, { useState } from 'react';
import { mockShchedules, ShiftSchedule } from '@/lib/mock-staff-data';
import { ShiftCard } from './shift-card';
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight, Plus, Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function ShiftCalendar() {
  const [currentWeek, setCurrentWeek] = useState('Aug 01 — Aug 07, 2026');

  const daysOfWeek = [
    { name: 'Mon', date: 'Aug 01' },
    { name: 'Tue', date: 'Aug 02', isToday: true },
    { name: 'Wed', date: 'Aug 03' },
    { name: 'Thu', date: 'Aug 04' },
    { name: 'Fri', date: 'Aug 05' },
    { name: 'Sat', date: 'Aug 06' },
    { name: 'Sun', date: 'Aug 07' },
  ];

  return (
    <div className="space-y-6">
      {/* Calendar Controls */}
      <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2">
          <CalendarIcon className="w-4 h-4 text-emerald-600" />
          <span className="font-extrabold text-sm text-slate-900 dark:text-white">{currentWeek}</span>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" className="h-8 text-xs font-semibold">
            <ChevronLeft className="w-4 h-4 mr-1" /> Previous Week
          </Button>
          <Button variant="outline" size="sm" className="h-8 text-xs font-semibold">
            Next Week <ChevronRight className="w-4 h-4 ml-1" />
          </Button>
        </div>
      </div>

      {/* Week Grid Header */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
        {daysOfWeek.map((day) => (
          <div
            key={day.date}
            className={`p-3 rounded-xl border text-center text-xs space-y-1 transition-all ${
              day.isToday
                ? 'bg-emerald-600 text-white border-emerald-600 shadow-md'
                : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300'
            }`}
          >
            <span className={`text-[10px] uppercase font-bold block ${day.isToday ? 'text-emerald-100' : 'text-slate-400'}`}>
              {day.name}
            </span>
            <span className="text-sm font-black font-mono block">{day.date}</span>
          </div>
        ))}
      </div>

      {/* Shifts Listing */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <Clock className="w-4 h-4 text-emerald-600" />
            Scheduled Branch Shifts (Today & Upcoming)
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {mockShchedules.map((shift) => (
            <ShiftCard key={shift.id} shift={shift} />
          ))}
        </div>
      </div>
    </div>
  );
}
