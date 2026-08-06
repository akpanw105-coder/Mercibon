'use client';

import React, { useState } from 'react';
import { StaffHeader } from '@/components/staff/staff-header';
import { AttendanceSummary } from '@/components/staff/attendance-summary';
import { AttendanceTable } from '@/components/staff/attendance-table';
import { mockAttendanceRecords, AttendanceRecord } from '@/lib/mock-staff-data';
import { Clock, LogIn, LogOut, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function StaffAttendancePage() {
  const [records, setRecords] = useState<AttendanceRecord[]>(mockAttendanceRecords);
  const [clockedIn, setClockedIn] = useState(false);
  const [clockTime, setClockTime] = useState<string | null>(null);

  const handleClockIn = () => {
    const time = new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
    setClockedIn(true);
    setClockTime(time);

    const newRec: AttendanceRecord = {
      id: `ATT-${Math.floor(2000 + Math.random() * 8000)}`,
      staffId: 'STF-001',
      staffName: 'Mercy Edet John',
      role: 'Owner',
      date: '2026-08-02',
      clockIn: time,
      clockOut: '—',
      workingHours: 0.1,
      status: 'Present',
      branch: 'Etim Edem Park Main Store, Calabar',
      notes: 'Manual web clock-in',
    };

    setRecords([newRec, ...records]);
  };

  const handleClockOut = () => {
    setClockedIn(false);
  };

  return (
    <div className="space-y-6">
      <StaffHeader
        title="Attendance Tracking & Clock-Ins"
        description="Monitor staff punctuality, daily shift working hours, clock-in times, and unexcused absence logs."
        currentTab="attendance"
      />

      {/* POS Quick Clock-In Widget */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-2xl bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
            <Clock className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wide block">
              POS Terminal Duty Quick Clock
            </span>
            <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
              {clockedIn ? `Clocked In at ${clockTime}` : 'Register Daily Terminal Attendance'}
            </h3>
            <p className="text-xs text-slate-500">Etim Edem Park Main Store • Calabar</p>
          </div>
        </div>

        <div className="flex items-center gap-2 w-full md:w-auto">
          {!clockedIn ? (
            <Button
              onClick={handleClockIn}
              className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs h-10 w-full md:w-auto px-5"
            >
              <LogIn className="w-4 h-4 mr-2" /> Clock In Now
            </Button>
          ) : (
            <Button
              onClick={handleClockOut}
              className="bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs h-10 w-full md:w-auto px-5"
            >
              <LogOut className="w-4 h-4 mr-2" /> Clock Out
            </Button>
          )}
        </div>
      </div>

      {/* Attendance KPI Cards */}
      <AttendanceSummary records={records} />

      {/* Detailed Attendance Log Table */}
      <AttendanceTable records={records} />
    </div>
  );
}
