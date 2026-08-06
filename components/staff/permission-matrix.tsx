'use client';

import React, { useState } from 'react';
import { mockPermissionMatrix, RoleType, PermissionAction } from '@/lib/mock-staff-data';
import { PermissionBadge } from './permission-badge';
import { RoleBadge } from './role-badge';
import { Shield, Info, Filter, Search } from 'lucide-react';

export function PermissionMatrix() {
  const [selectedRole, setSelectedRole] = useState<RoleType | 'All'>('All');
  const [searchModule, setSearchModule] = useState('');

  const rolesList: RoleType[] = [
    'Owner',
    'Administrator',
    'Store Manager',
    'Cashier',
    'Inventory Officer',
    'Sales Representative',
    'Procurement Officer',
    'Finance Officer',
    'Viewer',
  ];

  const filteredMatrix = mockPermissionMatrix.filter((row) =>
    row.module.toLowerCase().includes(searchModule.toLowerCase())
  );

  return (
    <div className="space-y-4">
      {/* Matrix Controls */}
      <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <Search className="w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Filter system modules..."
            value={searchModule}
            onChange={(e) => setSearchModule(e.target.value)}
            className="px-3 py-1.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500 w-full sm:w-64"
          />
        </div>

        <div className="flex items-center gap-2 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0 scrollbar-none">
          <span className="font-bold text-slate-500 whitespace-nowrap">Highlight Role:</span>
          <select
            value={selectedRole}
            onChange={(e) => setSelectedRole(e.target.value as any)}
            className="px-3 py-1.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-bold text-slate-900 dark:text-white"
          >
            <option value="All">All Roles Overview</option>
            {rolesList.map((r) => (
              <option key={r} value={r}>
                {r} Role
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Permission Table */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-700 dark:text-slate-300">
            <thead className="bg-slate-900 text-white font-extrabold border-b border-slate-800">
              <tr>
                <th className="py-3.5 px-4 min-w-[160px]">System Module</th>
                {(selectedRole === 'All' ? rolesList : [selectedRole]).map((r) => (
                  <th key={r} className="py-3.5 px-3 text-center min-w-[120px]">
                    <RoleBadge role={r} size="sm" />
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-medium">
              {filteredMatrix.map((row) => (
                <tr key={row.module} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors">
                  <td className="py-3.5 px-4 font-extrabold text-slate-900 dark:text-white bg-slate-50/50 dark:bg-slate-800/20">
                    {row.module}
                  </td>

                  {(selectedRole === 'All' ? rolesList : [selectedRole]).map((r) => {
                    const rights = row.permissionsByRole[r] || {
                      View: false,
                      Create: false,
                      Edit: false,
                      Delete: false,
                      Approve: false,
                      Export: false,
                    };

                    const actions: PermissionAction[] = ['View', 'Create', 'Edit', 'Delete', 'Approve', 'Export'];

                    return (
                      <td key={r} className="py-3.5 px-3 text-center align-top">
                        <div className="flex flex-wrap justify-center gap-1 max-w-[140px] mx-auto">
                          {actions.map((act) => (
                            <PermissionBadge key={act} action={act} allowed={rights[act]} />
                          ))}
                        </div>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
