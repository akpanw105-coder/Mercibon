'use client';

import React from 'react';
import { StaffHeader } from '@/components/staff/staff-header';
import { PermissionMatrix } from '@/components/staff/permission-matrix';
import { KeyRound, ShieldAlert } from 'lucide-react';

export default function StaffPermissionsPage() {
  return (
    <div className="space-y-6">
      <StaffHeader
        title="Visual Permissions Matrix"
        description="Granular permission mapping across system modules, actions (View, Create, Edit, Delete, Approve, Export), and assigned roles."
        currentTab="permissions"
      />

      <div className="bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-amber-900 dark:text-amber-300 p-4 rounded-2xl text-xs font-medium flex items-center gap-3">
        <ShieldAlert className="w-5 h-5 text-amber-600 shrink-0" />
        <div>
          <strong className="font-extrabold block">Visual Access Control Reference</strong>
          <span>
            Permissions represented here reflect active client UI visibility and POS checkout enforcement rules for Mercibon Ventures staff.
          </span>
        </div>
      </div>

      <PermissionMatrix />
    </div>
  );
}
