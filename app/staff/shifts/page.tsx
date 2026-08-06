'use client';

import React from 'react';
import { StaffHeader } from '@/components/staff/staff-header';
import { ShiftCalendar } from '@/components/staff/shift-calendar';

export default function StaffShiftsPage() {
  return (
    <div className="space-y-6">
      <StaffHeader
        title="Shift Roster & Scheduling"
        description="Organize morning, afternoon, evening, and weekend shift rosters across Mercibon Ventures commodity depots."
        currentTab="shifts"
      />

      <ShiftCalendar />
    </div>
  );
}
