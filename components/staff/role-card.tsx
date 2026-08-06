'use client';

import React from 'react';
import Link from 'next/link';
import { RoleDefinition } from '@/lib/mock-staff-data';
import { RoleBadge } from './role-badge';
import { Shield, Users, Key, ArrowRight } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

interface RoleCardProps {
  role: RoleDefinition;
}

export function RoleCard({ role }: RoleCardProps) {
  return (
    <Card className="border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm hover:shadow-md transition-all flex flex-col justify-between">
      <CardContent className="p-5 space-y-4">
        {/* Role Header */}
        <div className="flex items-center justify-between">
          <RoleBadge role={role.name} size="md" />
          <span className="text-xs font-mono font-bold text-slate-400">{role.id}</span>
        </div>

        {/* Description */}
        <p className="text-xs text-slate-600 dark:text-slate-400 font-medium leading-relaxed min-h-[40px]">
          {role.description}
        </p>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 gap-2 text-xs pt-2">
          <div className="p-2.5 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-100 dark:border-slate-800 flex items-center gap-2">
            <Users className="w-4 h-4 text-emerald-600" />
            <div>
              <span className="text-[10px] text-slate-400 font-bold block">Assigned Staff</span>
              <span className="text-sm font-extrabold text-slate-900 dark:text-white font-mono">
                {role.assignedStaffCount} {role.assignedStaffCount === 1 ? 'Person' : 'People'}
              </span>
            </div>
          </div>

          <div className="p-2.5 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-100 dark:border-slate-800 flex items-center gap-2">
            <Key className="w-4 h-4 text-purple-600" />
            <div>
              <span className="text-[10px] text-slate-400 font-bold block font-sans">Grant Rights</span>
              <span className="text-sm font-extrabold text-purple-700 dark:text-purple-300 font-mono">
                {role.permissionCount} Rights
              </span>
            </div>
          </div>
        </div>

        {/* Footer Link to Permissions Matrix */}
        <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <span className="text-[11px] text-slate-400 font-semibold">Configured Rights</span>
          <Link href={`/staff/permissions`}>
            <Button size="sm" variant="ghost" className="text-xs font-bold text-emerald-600 hover:bg-emerald-50 h-8">
              Matrix View <ArrowRight className="w-3.5 h-3.5 ml-1" />
            </Button>
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}
