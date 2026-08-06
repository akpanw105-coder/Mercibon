'use client';

import React from 'react';
import { StaffHeader } from '@/components/staff/staff-header';
import { ActivityLog } from '@/components/staff/activity-log';
import { Activity } from 'lucide-react';

export default function StaffActivityPage() {
  return (
    <div className="space-y-6">
      <StaffHeader
        title="Staff Activity & Audit Logs"
        description="Immutable system audit trail tracking POS checkouts, inventory adjustments, expense approvals, and offline sync triggers."
        currentTab="activity"
      />

      <ActivityLog />
    </div>
  );
}
