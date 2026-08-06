'use client';

import React from 'react';
import Link from 'next/link';
import { StaffMember } from '@/lib/mock-staff-data';
import { RoleBadge } from './role-badge';
import { StatusBadge } from './status-badge';
import { Eye, Edit, Phone, Mail, MapPin } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface StaffTableProps {
  staffList: StaffMember[];
  onDeactivate?: (id: string) => void;
}

export function StaffTable({ staffList }: StaffTableProps) {
  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs text-slate-700 dark:text-slate-300">
          <thead className="bg-slate-50 dark:bg-slate-800/80 text-slate-500 font-extrabold uppercase border-b border-slate-200 dark:border-slate-800">
            <tr>
              <th className="py-3.5 px-4">Staff Member</th>
              <th className="py-3.5 px-4">Role & Dept</th>
              <th className="py-3.5 px-4">Branch Depot</th>
              <th className="py-3.5 px-4">Contact Details</th>
              <th className="py-3.5 px-4 text-center">Attendance</th>
              <th className="py-3.5 px-4 text-center">Status</th>
              <th className="py-3.5 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-medium">
            {staffList.map((staff) => {
              const initials = staff.name
                .split(' ')
                .map((n) => n[0])
                .join('')
                .substring(0, 2)
                .toUpperCase();

              return (
                <tr key={staff.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors">
                  {/* Staff Info */}
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-600 to-teal-800 text-white font-black text-xs flex items-center justify-center shadow-xs shrink-0">
                        {initials}
                      </div>
                      <div>
                        <Link
                          href={`/staff/${staff.id}`}
                          className="font-extrabold text-slate-900 dark:text-white hover:text-emerald-600 transition-colors block"
                        >
                          {staff.name}
                        </Link>
                        <div className="flex items-center gap-2 text-[11px] text-slate-400">
                          <span className="font-mono">{staff.id}</span>
                          <span>•</span>
                          <span>{staff.employmentType}</span>
                        </div>
                      </div>
                    </div>
                  </td>

                  {/* Role & Dept */}
                  <td className="py-3 px-4">
                    <div className="space-y-1">
                      <RoleBadge role={staff.role} size="sm" />
                      <p className="text-[11px] text-slate-500 font-semibold">{staff.department}</p>
                    </div>
                  </td>

                  {/* Branch Depot */}
                  <td className="py-3 px-4">
                    <span className="font-semibold text-slate-800 dark:text-slate-200">
                      {staff.branch.split(',')[0]}
                    </span>
                    <span className="text-[10px] text-slate-400 block font-normal">Calabar</span>
                  </td>

                  {/* Contact */}
                  <td className="py-3 px-4 text-[11px] space-y-0.5">
                    <div className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
                      <Phone className="w-3 h-3 text-slate-400" />
                      <span>{staff.phone}</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-slate-400 truncate max-w-[160px]">
                      <Mail className="w-3 h-3 text-slate-400" />
                      <span className="truncate">{staff.email}</span>
                    </div>
                  </td>

                  {/* Attendance */}
                  <td className="py-3 px-4 text-center font-mono font-bold">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[11px] ${
                        staff.attendanceStats.attendanceRate >= 96
                          ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                          : 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
                      }`}
                    >
                      {staff.attendanceStats.attendanceRate}%
                    </span>
                  </td>

                  {/* Status */}
                  <td className="py-3 px-4 text-center">
                    <StatusBadge status={staff.status} size="sm" />
                  </td>

                  {/* Actions */}
                  <td className="py-3 px-4 text-right">
                    <div className="flex items-center justify-end gap-1">
                      <Link href={`/staff/${staff.id}`}>
                        <Button size="sm" variant="ghost" className="h-8 w-8 p-0" title="View Profile">
                          <Eye className="w-4 h-4 text-slate-500" />
                        </Button>
                      </Link>
                      <Link href={`/staff/${staff.id}/edit`}>
                        <Button size="sm" variant="ghost" className="h-8 w-8 p-0 text-blue-600" title="Edit Staff">
                          <Edit className="w-4 h-4" />
                        </Button>
                      </Link>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
