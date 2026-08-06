'use client';

import React from 'react';
import { useParams, useRouter } from 'next/navigation';
import { StaffHeader } from '@/components/staff/staff-header';
import { StaffForm } from '@/components/staff/staff-form';
import { mockStaffList } from '@/lib/mock-staff-data';

export default function EditStaffPage() {
  const params = useParams();
  const id = params?.id as string;
  const staff = mockStaffList.find((s) => s.id === id) || mockStaffList[0];

  return (
    <div className="space-y-6">
      <StaffHeader
        title={`Edit Staff — ${staff.name}`}
        description={`Update roles, contact info, or branch depot assignment for ${staff.id}.`}
        currentTab="directory"
      />

      <StaffForm initialData={staff} isEdit={true} />
    </div>
  );
}
