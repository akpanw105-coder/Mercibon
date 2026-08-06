'use client';

import React from 'react';
import Link from 'next/link';
import { StaffMember, mockPermissionMatrix } from '@/lib/mock-staff-data';
import { RoleBadge } from './role-badge';
import { StatusBadge } from './status-badge';
import { PermissionBadge } from './permission-badge';
import { StaffPerformanceCard } from './staff-performance-card';
import {
  Mail,
  Phone,
  MapPin,
  Calendar,
  Building,
  Shield,
  Clock,
  Edit,
  ArrowLeft,
  UserCheck,
  AlertCircle,
  FileText,
  Activity,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

interface StaffProfileProps {
  staff: StaffMember;
}

export function StaffProfile({ staff }: StaffProfileProps) {
  const initials = staff.name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .substring(0, 2)
    .toUpperCase();

  // Filter permission matrix for staff's role
  const rolePermissions = mockPermissionMatrix.map((row) => ({
    module: row.module,
    actions: row.permissionsByRole[staff.role] || {
      View: false,
      Create: false,
      Edit: false,
      Delete: false,
      Approve: false,
      Export: false,
    },
  }));

  return (
    <div className="space-y-6">
      {/* Top Action Bar */}
      <div className="flex items-center justify-between">
        <Link href="/staff">
          <Button variant="ghost" size="sm" className="text-xs font-semibold">
            <ArrowLeft className="w-4 h-4 mr-1" /> Back to Staff Directory
          </Button>
        </Link>

        <Link href={`/staff/${staff.id}/edit`}>
          <Button size="sm" className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold">
            <Edit className="w-3.5 h-3.5 mr-1.5" /> Edit Staff Profile
          </Button>
        </Link>
      </div>

      {/* Main Header Banner */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex items-center gap-5">
            {/* Photo Placeholder */}
            <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-emerald-600 to-teal-800 text-white font-black text-2xl flex items-center justify-center shadow-lg shrink-0 border-4 border-white dark:border-slate-800">
              {initials}
            </div>

            <div className="space-y-1">
              <div className="flex items-center gap-3 flex-wrap">
                <h1 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
                  {staff.name}
                </h1>
                <StatusBadge status={staff.status} size="md" />
              </div>

              <div className="flex items-center gap-2 flex-wrap text-xs text-slate-500 font-medium">
                <span className="font-mono bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded text-slate-700 dark:text-slate-300 font-bold">
                  {staff.id}
                </span>
                <span>•</span>
                <span className="font-semibold text-slate-700 dark:text-slate-300">{staff.jobTitle}</span>
                <span>•</span>
                <span>{staff.department}</span>
              </div>

              <div className="flex items-center gap-2 pt-1">
                <RoleBadge role={staff.role} size="md" />
                <span className="text-xs text-slate-500 font-semibold">• {staff.employmentType}</span>
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row md:flex-col items-start md:items-end gap-2 text-xs text-slate-500 font-medium bg-slate-50 dark:bg-slate-800/60 p-4 rounded-xl border border-slate-200/60 dark:border-slate-700/60 w-full md:w-auto">
            <div className="flex items-center gap-2">
              <Building className="w-4 h-4 text-emerald-600" />
              <span className="font-bold text-slate-800 dark:text-slate-200">{staff.branch}</span>
            </div>
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-blue-600" />
              <span>Joined: {new Date(staff.dateJoined).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Grid Content: Details & Performance */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Personal Information & Emergency Contact */}
        <div className="space-y-6 lg:col-span-2">
          {/* Personal Info Card */}
          <Card className="border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">
            <CardHeader className="pb-3 border-b border-slate-100 dark:border-slate-800">
              <CardTitle className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                <UserCheck className="w-4 h-4 text-emerald-600" />
                Personal & Contact Details
              </CardTitle>
            </CardHeader>

            <CardContent className="pt-4 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="space-y-1">
                <span className="text-slate-500 font-bold block">Email Address</span>
                <div className="flex items-center gap-2 text-slate-900 dark:text-white font-semibold">
                  <Mail className="w-3.5 h-3.5 text-slate-400" />
                  <span>{staff.email}</span>
                </div>
              </div>

              <div className="space-y-1">
                <span className="text-slate-500 font-bold block">Phone Number</span>
                <div className="flex items-center gap-2 text-slate-900 dark:text-white font-semibold">
                  <Phone className="w-3.5 h-3.5 text-slate-400" />
                  <span>{staff.phone}</span>
                </div>
              </div>

              <div className="space-y-1 sm:col-span-2">
                <span className="text-slate-500 font-bold block">Residential Address</span>
                <div className="flex items-start gap-2 text-slate-900 dark:text-white font-semibold">
                  <MapPin className="w-3.5 h-3.5 text-rose-500 mt-0.5 shrink-0" />
                  <span>{staff.address}</span>
                </div>
              </div>

              <div className="space-y-1 sm:col-span-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                <span className="text-slate-500 font-bold block">Administrative Notes</span>
                <p className="text-slate-600 dark:text-slate-400 font-medium bg-slate-50 dark:bg-slate-800/50 p-3 rounded-xl">
                  {staff.notes || 'No administrative notes recorded.'}
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Emergency Contact */}
          <Card className="border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">
            <CardHeader className="pb-3 border-b border-slate-100 dark:border-slate-800">
              <CardTitle className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-rose-500" />
                Emergency Contact Details
              </CardTitle>
            </CardHeader>

            <CardContent className="pt-4 grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
              <div>
                <span className="text-slate-500 font-bold block">Contact Person</span>
                <span className="font-extrabold text-slate-900 dark:text-white">
                  {staff.emergencyContact.name}
                </span>
              </div>

              <div>
                <span className="text-slate-500 font-bold block">Relationship</span>
                <span className="font-semibold text-slate-700 dark:text-slate-300">
                  {staff.emergencyContact.relationship}
                </span>
              </div>

              <div>
                <span className="text-slate-500 font-bold block">Emergency Phone</span>
                <span className="font-mono font-bold text-slate-900 dark:text-white">
                  {staff.emergencyContact.phone}
                </span>
              </div>
            </CardContent>
          </Card>

          {/* Permissions Matrix for this Staff Role */}
          <Card className="border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">
            <CardHeader className="pb-3 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                  <Shield className="w-4 h-4 text-purple-600" />
                  Assigned Role Permissions ({staff.role})
                </CardTitle>
                <Link href="/staff/permissions" className="text-xs text-emerald-600 hover:underline font-bold">
                  Full Permission Matrix →
                </Link>
              </div>
            </CardHeader>

            <CardContent className="pt-4 overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 font-bold uppercase">
                    <th className="py-2 px-3">System Module</th>
                    <th className="py-2 px-3 text-center">View</th>
                    <th className="py-2 px-3 text-center">Create</th>
                    <th className="py-2 px-3 text-center">Edit</th>
                    <th className="py-2 px-3 text-center">Delete</th>
                    <th className="py-2 px-3 text-center">Approve</th>
                    <th className="py-2 px-3 text-center">Export</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-medium">
                  {rolePermissions.map((row) => (
                    <tr key={row.module} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                      <td className="py-2.5 px-3 font-bold text-slate-800 dark:text-slate-200">
                        {row.module}
                      </td>
                      <td className="py-2.5 px-3 text-center">
                        <PermissionBadge action="View" allowed={row.actions.View} showIconOnly />
                      </td>
                      <td className="py-2.5 px-3 text-center">
                        <PermissionBadge action="Create" allowed={row.actions.Create} showIconOnly />
                      </td>
                      <td className="py-2.5 px-3 text-center">
                        <PermissionBadge action="Edit" allowed={row.actions.Edit} showIconOnly />
                      </td>
                      <td className="py-2.5 px-3 text-center">
                        <PermissionBadge action="Delete" allowed={row.actions.Delete} showIconOnly />
                      </td>
                      <td className="py-2.5 px-3 text-center">
                        <PermissionBadge action="Approve" allowed={row.actions.Approve} showIconOnly />
                      </td>
                      <td className="py-2.5 px-3 text-center">
                        <PermissionBadge action="Export" allowed={row.actions.Export} showIconOnly />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </CardContent>
          </Card>
        </div>

        {/* Right Column: Performance Summary & Attendance Stats */}
        <div className="space-y-6">
          <StaffPerformanceCard staff={staff} />

          {/* Detailed Attendance Stats */}
          <Card className="border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">
            <CardHeader className="pb-3 border-b border-slate-100 dark:border-slate-800">
              <CardTitle className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                <Clock className="w-4 h-4 text-blue-600" />
                Attendance Log Stats
              </CardTitle>
            </CardHeader>

            <CardContent className="pt-4 space-y-3 text-xs">
              <div className="flex items-center justify-between p-2.5 bg-slate-50 dark:bg-slate-800/60 rounded-xl">
                <span className="font-bold text-slate-600 dark:text-slate-400">Total Shifts Present</span>
                <span className="font-mono font-black text-emerald-600">{staff.attendanceStats.present}</span>
              </div>

              <div className="flex items-center justify-between p-2.5 bg-slate-50 dark:bg-slate-800/60 rounded-xl">
                <span className="font-bold text-slate-600 dark:text-slate-400">Late Arrivals</span>
                <span className="font-mono font-black text-amber-600">{staff.attendanceStats.late}</span>
              </div>

              <div className="flex items-center justify-between p-2.5 bg-slate-50 dark:bg-slate-800/60 rounded-xl">
                <span className="font-bold text-slate-600 dark:text-slate-400">Unexcused Absences</span>
                <span className="font-mono font-black text-rose-600">{staff.attendanceStats.absent}</span>
              </div>

              <div className="flex items-center justify-between p-2.5 bg-slate-50 dark:bg-slate-800/60 rounded-xl">
                <span className="font-bold text-slate-600 dark:text-slate-400">Approved Leave Days</span>
                <span className="font-mono font-black text-blue-600">{staff.attendanceStats.onLeave}</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
