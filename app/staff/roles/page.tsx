'use client';

import React from 'react';
import { StaffHeader } from '@/components/staff/staff-header';
import { RoleCard } from '@/components/staff/role-card';
import { mockRolesList } from '@/lib/mock-staff-data';
import { ShieldCheck, Plus, KeyRound } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

export default function StaffRolesPage() {
  return (
    <div className="space-y-6">
      <StaffHeader
        title="Role-Based Access Control (RBAC)"
        description="Manage system role definitions, scope boundaries, and access privileges across Mercibon Ventures depots."
        currentTab="roles"
      />

      {/* Intro Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white p-4 sm:p-6 rounded-2xl shadow-md border border-slate-800 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-emerald-400" />
            <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider">
              System Authorization Engine
            </span>
          </div>
          <h2 className="text-xl font-extrabold tracking-tight">9 Pre-Configured Operational Roles</h2>
          <p className="text-xs text-slate-300 max-w-xl">
            Each staff member is assigned a single role defining their UI permissions, transaction approval limits, and export capabilities.
          </p>
        </div>

        <Link href="/staff/permissions">
          <Button size="sm" className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs h-9">
            <KeyRound className="w-3.5 h-3.5 mr-1.5" /> View Permission Matrix
          </Button>
        </Link>
      </div>

      {/* Roles Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {mockRolesList.map((role) => (
          <RoleCard key={role.id} role={role} />
        ))}
      </div>
    </div>
  );
}
