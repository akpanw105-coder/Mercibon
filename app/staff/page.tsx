'use client';

import React, { useState } from 'react';
import { StaffHeader } from '@/components/staff/staff-header';
import { StaffSummaryCard } from '@/components/staff/staff-summary-card';
import { StaffFilter } from '@/components/staff/staff-filter';
import { StaffTable } from '@/components/staff/staff-table';
import { StaffCard } from '@/components/staff/staff-card';
import {
  mockStaffList,
  mockRolesList,
  mockStaffActivities,
  StaffMember,
} from '@/lib/mock-staff-data';
import {
  Users,
  UserCheck,
  UserX,
  Clock,
  ShieldCheck,
  Mail,
  AlertTriangle,
  Activity,
  ArrowRight,
} from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';

export default function StaffDirectoryPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRole, setSelectedRole] = useState('All Roles');
  const [selectedDepartment, setSelectedDepartment] = useState('All Departments');
  const [selectedStatus, setSelectedStatus] = useState('All Statuses');
  const [selectedBranch, setSelectedBranch] = useState('All Branches');
  const [sortBy, setSortBy] = useState('name');
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('table');

  // KPI calculations
  const totalStaff = mockStaffList.length;
  const activeStaff = mockStaffList.filter((s) => s.status === 'Active' || s.status === 'On Duty').length;
  const onDutyCount = mockStaffList.filter((s) => s.status === 'On Duty').length;
  const offDutyCount = mockStaffList.filter((s) => s.status === 'Off Duty').length;
  const pendingInvites = mockStaffList.filter((s) => s.status === 'Pending Invitation').length;
  const activeRolesCount = mockRolesList.length;

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedRole('All Roles');
    setSelectedDepartment('All Departments');
    setSelectedStatus('All Statuses');
    setSelectedBranch('All Branches');
    setSortBy('name');
  };

  // Filter staff list
  const filteredStaff = mockStaffList.filter((staff) => {
    const matchesQuery =
      staff.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      staff.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      staff.phone.includes(searchQuery) ||
      staff.id.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesRole = selectedRole === 'All Roles' || staff.role === selectedRole;
    const matchesDept = selectedDepartment === 'All Departments' || staff.department === selectedDepartment;
    const matchesStatus = selectedStatus === 'All Statuses' || staff.status === selectedStatus;
    const matchesBranch = selectedBranch === 'All Branches' || staff.branch === selectedBranch;

    return matchesQuery && matchesRole && matchesDept && matchesStatus && matchesBranch;
  });

  // Sort staff list
  const sortedStaff = [...filteredStaff].sort((a, b) => {
    if (sortBy === 'name') return a.name.localeCompare(b.name);
    if (sortBy === 'role') return a.role.localeCompare(b.role);
    if (sortBy === 'dateJoined') return new Date(b.dateJoined).getTime() - new Date(a.dateJoined).getTime();
    if (sortBy === 'attendance') return b.attendanceStats.attendanceRate - a.attendanceStats.attendanceRate;
    if (sortBy === 'performance') return b.performanceScore.salesVolume - a.performanceScore.salesVolume;
    return 0;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <StaffHeader
        title="Staff & Permissions Management"
        description="Oversee employee records, role-based access control (RBAC), shift schedules, and daily POS clock-ins for Mercibon Ventures depots."
        currentTab="directory"
      />

      {/* Staff KPI Dashboard Summary */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <StaffSummaryCard
          title="Total Staff"
          value={totalStaff}
          subtitle="Registered team members"
          icon={Users}
          colorScheme="slate"
        />

        <StaffSummaryCard
          title="Staff On Duty"
          value={onDutyCount}
          subtitle="Currently clocked into POS"
          icon={UserCheck}
          colorScheme="emerald"
          badgeText="Active Shift"
          progressPercent={(onDutyCount / totalStaff) * 100}
        />

        <StaffSummaryCard
          title="Staff Off Duty"
          value={offDutyCount}
          subtitle="Off-shift or weekend"
          icon={UserX}
          colorScheme="blue"
        />

        <StaffSummaryCard
          title="Attendance Rate"
          value="97.2%"
          subtitle="3 late arrivals today"
          icon={Clock}
          colorScheme="amber"
          badgeText="Target 95%"
        />

        <StaffSummaryCard
          title="Pending Invites"
          value={pendingInvites}
          subtitle="Awaiting email setup"
          icon={Mail}
          colorScheme="purple"
        />

        <StaffSummaryCard
          title="Active Roles"
          value={activeRolesCount}
          subtitle="Configured RBAC profiles"
          icon={ShieldCheck}
          colorScheme="rose"
        />
      </div>

      {/* Directory Filter Bar */}
      <StaffFilter
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        selectedRole={selectedRole}
        onRoleChange={setSelectedRole}
        selectedDepartment={selectedDepartment}
        onDepartmentChange={setSelectedDepartment}
        selectedStatus={selectedStatus}
        onStatusChange={setSelectedStatus}
        selectedBranch={selectedBranch}
        onBranchChange={setSelectedBranch}
        sortBy={sortBy}
        onSortChange={setSortBy}
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        onResetFilters={resetFilters}
      />

      {/* Directory Content (Table vs Grid) */}
      {sortedStaff.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-12 text-center space-y-3">
          <Users className="w-12 h-12 text-slate-300 mx-auto" />
          <h3 className="text-base font-bold text-slate-800 dark:text-slate-200">No Staff Members Found</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            No employees match your search query or filter criteria. Try resetting the filters.
          </p>
          <Button size="sm" variant="outline" onClick={resetFilters} className="text-xs font-bold">
            Reset Filters
          </Button>
        </div>
      ) : viewMode === 'table' ? (
        <StaffTable staffList={sortedStaff} />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {sortedStaff.map((staff) => (
            <StaffCard key={staff.id} staff={staff} />
          ))}
        </div>
      )}

      {/* Recent Activities Section */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-purple-100 text-purple-800 dark:bg-purple-950/60 dark:text-purple-300">
              <Activity className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
                Recent Staff System Activity
              </h3>
              <p className="text-xs text-slate-500">Live POS checkout & operational action audit stream</p>
            </div>
          </div>

          <Link href="/staff/activity">
            <Button size="sm" variant="ghost" className="text-xs font-bold text-emerald-600 hover:bg-emerald-50">
              View Full Audit Log <ArrowRight className="w-3.5 h-3.5 ml-1" />
            </Button>
          </Link>
        </div>

        <div className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
          {mockStaffActivities.slice(0, 4).map((act) => (
            <div key={act.id} className="py-2.5 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="font-mono text-[10px] text-slate-400 shrink-0">{act.timestamp}</span>
                <div>
                  <span className="font-extrabold text-slate-900 dark:text-white">{act.staffName}</span>
                  <span className="text-slate-500 ml-1 font-medium">({act.action})</span>
                  <p className="text-[11px] text-slate-400">{act.details}</p>
                </div>
              </div>
              <span className="font-mono text-[10px] text-slate-400 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded shrink-0">
                {act.module}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
