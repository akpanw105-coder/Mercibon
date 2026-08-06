'use client';

import React from 'react';
import { useParams, useRouter } from 'next/navigation';
import { StaffHeader } from '@/components/staff/staff-header';
import { StaffProfile } from '@/components/staff/staff-profile';
import { mockStaffList } from '@/lib/mock-staff-data';
import { Button } from '@/components/ui/button';
import { ArrowLeft, UserX } from 'lucide-react';

export default function StaffDetailPage() {
  const params = useParams();
  const id = params?.id as string;
  const router = useRouter();

  const staff = mockStaffList.find((s) => s.id === id) || mockStaffList[0];

  if (!staff) {
    return (
      <div className="space-y-6">
        <StaffHeader
          title="Staff Profile"
          description="Detailed view of employee credentials, role permissions, and attendance history."
          currentTab="directory"
        />

        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-12 text-center space-y-3">
          <UserX className="w-12 h-12 text-slate-300 mx-auto" />
          <h3 className="text-base font-bold text-slate-800 dark:text-slate-200">Staff Record Not Found</h3>
          <p className="text-xs text-slate-500">The requested staff ID "{id}" does not exist in the system.</p>
          <Button size="sm" onClick={() => router.push('/staff')} className="text-xs font-bold">
            <ArrowLeft className="w-3.5 h-3.5 mr-1" /> Return to Directory
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <StaffHeader
        title={`Staff Profile — ${staff.name}`}
        description={`Viewing detailed permissions, performance metrics, and emergency contacts for ${staff.id}.`}
        currentTab="directory"
      />

      <StaffProfile staff={staff} />
    </div>
  );
}
