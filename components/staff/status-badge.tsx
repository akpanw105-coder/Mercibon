'use client';

import React from 'react';
import { EmploymentStatus } from '@/lib/mock-staff-data';
import { Badge } from '@/components/ui/badge';

interface StatusBadgeProps {
  status: EmploymentStatus | 'Present' | 'Late' | 'Absent' | 'On Leave' | 'Scheduled' | 'In Progress' | 'Completed';
  size?: 'sm' | 'md';
}

export function StatusBadge({ status, size = 'sm' }: StatusBadgeProps) {
  const getVariant = () => {
    switch (status) {
      case 'Active':
      case 'On Duty':
      case 'Present':
      case 'Completed':
        return 'success';
      case 'Late':
      case 'In Progress':
      case 'Pending Invitation':
        return 'warning';
      case 'Inactive':
      case 'Absent':
        return 'danger';
      case 'Off Duty':
      case 'On Leave':
      case 'Scheduled':
        return 'info';
      default:
        return 'neutral';
    }
  };

  return (
    <Badge variant={getVariant()} size={size}>
      <span className="capitalize">{status}</span>
    </Badge>
  );
}
