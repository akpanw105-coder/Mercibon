'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Users,
  ShieldCheck,
  KeyRound,
  Clock,
  CalendarDays,
  Activity,
  Plus,
  UserPlus,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { InviteDialog } from './invite-dialog';

interface StaffHeaderProps {
  title: string;
  description: string;
  currentTab: 'directory' | 'roles' | 'permissions' | 'attendance' | 'shifts' | 'activity';
  onInviteSuccess?: () => void;
}

export function StaffHeader({ title, description, currentTab }: StaffHeaderProps) {
  const [inviteOpen, setInviteOpen] = useState(false);

  const tabs = [
    { id: 'directory', label: 'Staff Directory', href: '/staff', icon: Users },
    { id: 'roles', label: 'Roles & Access', href: '/staff/roles', icon: ShieldCheck },
    { id: 'permissions', label: 'Permissions Matrix', href: '/staff/permissions', icon: KeyRound },
    { id: 'attendance', label: 'Attendance Tracking', href: '/staff/attendance', icon: Clock },
    { id: 'shifts', label: 'Shift Roster', href: '/staff/shifts', icon: CalendarDays },
    { id: 'activity', label: 'Audit Activity Logs', href: '/staff/activity', icon: Activity },
  ];

  return (
    <div className="space-y-4 border-b border-slate-200 dark:border-slate-800 pb-4">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider">
              Mercibon Ventures • Calabar HQ
            </span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
            {title}
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 max-w-2xl mt-0.5">{description}</p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setInviteOpen(true)}
            className="text-xs font-bold border-slate-300 dark:border-slate-700 h-9"
          >
            <UserPlus className="w-3.5 h-3.5 mr-1.5 text-emerald-600" />
            <span>Invite Staff</span>
          </Button>

          <Link href="/staff/new">
            <Button
              size="sm"
              className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold h-9"
            >
              <Plus className="w-3.5 h-3.5 mr-1.5" />
              <span>Add New Staff</span>
            </Button>
          </Link>
        </div>
      </div>

      {/* Sub-Navigation Tabs */}
      <nav aria-label="Staff Management Navigation Tabs" className="flex items-center gap-1 overflow-x-auto pb-1 scrollbar-none">
        {tabs.map((tab) => {
          const IconComponent = tab.icon;
          const active = currentTab === tab.id;

          return (
            <Link
              key={tab.id}
              href={tab.href}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
                active
                  ? 'bg-slate-900 text-white shadow-md dark:bg-emerald-600'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-white dark:hover:bg-slate-800'
              }`}
            >
              <IconComponent className="w-4 h-4" />
              <span>{tab.label}</span>
            </Link>
          );
        })}
      </nav>

      {/* Invite Modal Dialog */}
      <InviteDialog open={inviteOpen} onClose={() => setInviteOpen(false)} />
    </div>
  );
}
