'use client';

import React, { useState } from 'react';
import { AttendanceRecord } from '@/lib/mock-staff-data';
import { StatusBadge } from './status-badge';
import { RoleBadge } from './role-badge';
import { Clock, Calendar, Filter, Search } from 'lucide-react';

interface AttendanceTableProps {
  records: AttendanceRecord[];
}

export function AttendanceTable({ records }: AttendanceTableProps) {
  const [filterStatus, setFilterStatus] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredRecords = records.filter((rec) => {
    const matchesStatus = filterStatus === 'All' || rec.status === filterStatus;
    const matchesSearch =
      rec.staffName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      rec.staffId.toLowerCase().includes(searchQuery.toLowerCase()) ||
      rec.branch.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  return (
    <div className="space-y-4">
      {/* Search & Filter Controls */}
      <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
        <div className="relative flex-1 w-full max-w-sm">
          <input
            type="text"
            placeholder="Filter attendance by staff name or branch..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-medium focus:ring-2 focus:ring-emerald-500 focus:outline-none"
          />
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <span className="font-bold text-slate-500">Status:</span>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-bold text-slate-900 dark:text-white"
          >
            <option value="All">All Attendance Logs</option>
            <option value="Present">Present</option>
            <option value="Late">Late</option>
            <option value="Absent">Absent</option>
            <option value="On Leave">On Leave</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-700 dark:text-slate-300">
            <thead className="bg-slate-50 dark:bg-slate-800/80 text-slate-500 font-extrabold uppercase border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="py-3.5 px-4">Date & Log ID</th>
                <th className="py-3.5 px-4">Staff Member</th>
                <th className="py-3.5 px-4">Role</th>
                <th className="py-3.5 px-4">Branch Location</th>
                <th className="py-3.5 px-4 text-center">Clock In</th>
                <th className="py-3.5 px-4 text-center">Clock Out</th>
                <th className="py-3.5 px-4 text-center">Hours</th>
                <th className="py-3.5 px-4 text-center">Status</th>
                <th className="py-3.5 px-4">Remarks & Notes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-medium">
              {filteredRecords.map((rec) => (
                <tr key={rec.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors">
                  <td className="py-3 px-4">
                    <span className="font-bold text-slate-900 dark:text-white block">{rec.date}</span>
                    <span className="font-mono text-[10px] text-slate-400">{rec.id}</span>
                  </td>

                  <td className="py-3 px-4">
                    <span className="font-extrabold text-slate-900 dark:text-white block">{rec.staffName}</span>
                    <span className="font-mono text-[10px] text-slate-400">{rec.staffId}</span>
                  </td>

                  <td className="py-3 px-4">
                    <RoleBadge role={rec.role} size="sm" />
                  </td>

                  <td className="py-3 px-4 font-semibold text-slate-700 dark:text-slate-300">
                    {rec.branch.split(',')[0]}
                  </td>

                  <td className="py-3 px-4 text-center font-mono font-bold text-emerald-700 dark:text-emerald-400">
                    {rec.clockIn}
                  </td>

                  <td className="py-3 px-4 text-center font-mono font-semibold text-slate-500">
                    {rec.clockOut}
                  </td>

                  <td className="py-3 px-4 text-center font-mono font-extrabold text-slate-900 dark:text-white">
                    {rec.workingHours > 0 ? `${rec.workingHours} hrs` : '—'}
                  </td>

                  <td className="py-3 px-4 text-center">
                    <StatusBadge status={rec.status} size="sm" />
                  </td>

                  <td className="py-3 px-4 text-[11px] text-slate-500 max-w-xs truncate">
                    {rec.notes || 'Normal attendance'}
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
