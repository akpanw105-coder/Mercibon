'use client';

import React from 'react';
import { StaffHeader } from '@/components/staff/staff-header';
import { StaffForm } from '@/components/staff/staff-form';

export default function NewStaffPage() {
  return (
    <div className="space-y-6">
      <StaffHeader
        title="Add New Staff Member"
        description="Register a new employee into Mercibon Ventures, assign role-based permissions, and dispatch credentials."
        currentTab="directory"
      />

      <StaffForm isEdit={false} />
    </div>
  );
}
