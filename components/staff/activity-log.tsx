'use client';

import React, { useState } from 'react';
import { mockStaffActivities, StaffActivityLog, SystemModule } from '@/lib/mock-staff-data';
import { RoleBadge } from './role-badge';
import {
  Activity,
  Search,
  Filter,
  ShoppingCart,
  Receipt,
  Package,
  Boxes,
  ShoppingBag,
  Users,
  Truck,
  BarChart3,
  Wifi,
  Key,
} from 'lucide-react';

export function ActivityLog() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedModule, setSelectedModule] = useState<string>('All');

  const filteredLogs = mockStaffActivities.filter((log) => {
    const matchesModule = selectedModule === 'All' || log.module === selectedModule;
    const matchesSearch =
      log.staffName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      log.action.toLowerCase().includes(searchQuery.toLowerCase()) ||
      log.details.toLowerCase().includes(searchQuery.toLowerCase()) ||
      log.ipAddress.includes(searchQuery);

    return matchesModule && matchesSearch;
  });

  const getModuleIcon = (mod: SystemModule) => {
    switch (mod) {
      case 'POS':
      case 'Sales':
        return <ShoppingCart className="w-4 h-4 text-emerald-600" />;
      case 'Finance':
        return <Receipt className="w-4 h-4 text-rose-600" />;
      case 'Inventory':
      case 'Products':
        return <Boxes className="w-4 h-4 text-amber-600" />;
      case 'Purchases':
        return <ShoppingBag className="w-4 h-4 text-teal-600" />;
      case 'Customers':
        return <Users className="w-4 h-4 text-cyan-600" />;
      case 'Suppliers':
        return <Truck className="w-4 h-4 text-indigo-600" />;
      case 'Reports':
        return <BarChart3 className="w-4 h-4 text-purple-600" />;
      case 'Offline Sync':
        return <Wifi className="w-4 h-4 text-blue-600" />;
      default:
        return <Activity className="w-4 h-4 text-slate-500" />;
    }
  };

  return (
    <div className="space-y-4">
      {/* Controls */}
      <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
        <div className="relative flex-1 w-full max-w-sm">
          <input
            type="text"
            placeholder="Search audit logs by staff, action or IP address..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-medium focus:ring-2 focus:ring-emerald-500 focus:outline-none"
          />
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <span className="font-bold text-slate-500">System Module:</span>
          <select
            value={selectedModule}
            onChange={(e) => setSelectedModule(e.target.value)}
            className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-bold text-slate-900 dark:text-white"
          >
            <option value="All">All Modules</option>
            <option value="POS">POS Terminal</option>
            <option value="Sales">Sales Ledger</option>
            <option value="Inventory">Inventory Stock</option>
            <option value="Finance">Finance & Expenses</option>
            <option value="Purchases">Purchases</option>
            <option value="Customers">Customers</option>
            <option value="Reports">Reports & Audit</option>
            <option value="Offline Sync">Offline Sync</option>
          </select>
        </div>
      </div>

      {/* Activity Table */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-700 dark:text-slate-300">
            <thead className="bg-slate-50 dark:bg-slate-800/80 text-slate-500 font-extrabold uppercase border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="py-3.5 px-4">Timestamp</th>
                <th className="py-3.5 px-4">Staff Member</th>
                <th className="py-3.5 px-4">Role</th>
                <th className="py-3.5 px-4">Action Performed</th>
                <th className="py-3.5 px-4">Module</th>
                <th className="py-3.5 px-4">Terminal IP</th>
                <th className="py-3.5 px-4">Log Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-medium">
              {filteredLogs.map((log) => (
                <tr key={log.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors">
                  <td className="py-3 px-4 font-mono text-[11px] font-bold text-slate-600 dark:text-slate-400 whitespace-nowrap">
                    {log.timestamp}
                  </td>

                  <td className="py-3 px-4">
                    <span className="font-extrabold text-slate-900 dark:text-white block">{log.staffName}</span>
                    <span className="font-mono text-[10px] text-slate-400">{log.staffId}</span>
                  </td>

                  <td className="py-3 px-4">
                    <RoleBadge role={log.role} size="sm" />
                  </td>

                  <td className="py-3 px-4 font-bold text-slate-900 dark:text-white">
                    {log.action}
                  </td>

                  <td className="py-3 px-4">
                    <div className="flex items-center gap-1.5 font-semibold text-slate-700 dark:text-slate-300">
                      {getModuleIcon(log.module)}
                      <span>{log.module}</span>
                    </div>
                  </td>

                  <td className="py-3 px-4 font-mono text-[11px] text-slate-500">
                    {log.ipAddress}
                  </td>

                  <td className="py-3 px-4 text-slate-600 dark:text-slate-400 max-w-sm">
                    {log.details}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
