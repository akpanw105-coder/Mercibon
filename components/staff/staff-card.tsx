'use client';

import React from 'react';
import Link from 'next/link';
import { StaffMember } from '@/lib/mock-staff-data';
import { RoleBadge } from './role-badge';
import { StatusBadge } from './status-badge';
import { Mail, Phone, MapPin, Calendar, Award, MoreVertical, Edit, Eye, UserX } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

interface StaffCardProps {
  staff: StaffMember;
  onDeactivate?: (id: string) => void;
}

export function StaffCard({ staff, onDeactivate }: StaffCardProps) {
  // Generate initials for avatar placeholder
  const initials = staff.name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .substring(0, 2)
    .toUpperCase();

  return (
    <Card className="border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm hover:shadow-md transition-all">
      <CardContent className="p-4 sm:p-5 space-y-4">
        {/* Card Header: Avatar, Name, Staff ID & Status */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-700 text-white font-black text-sm flex items-center justify-center shadow-md shrink-0">
              {initials}
            </div>
            <div>
              <div className="flex items-center gap-1.5 flex-wrap">
                <Link
                  href={`/staff/${staff.id}`}
                  className="text-sm font-extrabold text-slate-900 dark:text-white hover:text-emerald-600 transition-colors"
                >
                  {staff.name}
                </Link>
                <span className="text-[10px] font-mono font-bold text-slate-400 bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded">
                  {staff.id}
                </span>
              </div>
              <p className="text-xs text-slate-500 font-medium">{staff.jobTitle}</p>
            </div>
          </div>

          <StatusBadge status={staff.status} size="sm" />
        </div>

        {/* Role & Department */}
        <div className="flex items-center justify-between gap-2 pt-1">
          <RoleBadge role={staff.role} size="sm" />
          <span className="text-xs text-slate-500 font-semibold truncate max-w-[150px]">
            {staff.department}
          </span>
        </div>

        {/* Contact Metadata */}
        <div className="space-y-1.5 text-xs text-slate-600 dark:text-slate-400 bg-slate-50 dark:bg-slate-800/60 p-3 rounded-xl border border-slate-200/60 dark:border-slate-700/60 font-medium">
          <div className="flex items-center gap-2 truncate">
            <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span className="truncate">{staff.email}</span>
          </div>

          <div className="flex items-center gap-2">
            <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span>{staff.phone}</span>
          </div>

          <div className="flex items-center gap-2 truncate">
            <MapPin className="w-3.5 h-3.5 text-rose-500 shrink-0" />
            <span className="truncate">{staff.branch.split(',')[0]}</span>
          </div>
        </div>

        {/* Performance & Attendance Quick Metrics */}
        <div className="grid grid-cols-2 gap-2 text-center text-xs">
          <div className="p-2 bg-emerald-50/50 dark:bg-emerald-950/20 rounded-lg border border-emerald-100 dark:border-emerald-900/30">
            <span className="text-[10px] text-slate-500 uppercase font-bold block">Attendance</span>
            <span className="text-xs font-extrabold text-emerald-700 dark:text-emerald-400 font-mono">
              {staff.attendanceStats.attendanceRate}%
            </span>
          </div>

          <div className="p-2 bg-blue-50/50 dark:bg-blue-950/20 rounded-lg border border-blue-100 dark:border-blue-900/30">
            <span className="text-[10px] text-slate-500 uppercase font-bold block">Sales Volume</span>
            <span className="text-xs font-extrabold text-blue-700 dark:text-blue-400 font-mono">
              {staff.performanceScore.salesVolume > 0
                ? `₦${(staff.performanceScore.salesVolume / 1000000).toFixed(1)}M`
                : 'N/A'}
            </span>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
          <Link href={`/staff/${staff.id}`} className="flex-1">
            <Button size="sm" variant="outline" className="w-full text-xs h-8 font-semibold">
              <Eye className="w-3.5 h-3.5 mr-1 text-slate-500" /> View Profile
            </Button>
          </Link>

          <Link href={`/staff/${staff.id}/edit`}>
            <Button size="sm" variant="ghost" className="text-xs h-8 font-semibold text-blue-600 hover:bg-blue-50">
              <Edit className="w-3.5 h-3.5 mr-1" /> Edit
            </Button>
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}
