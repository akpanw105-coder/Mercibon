'use client';

import React, { useState, useMemo } from 'react';
import {
  mockSyncHistory,
  SyncHistoryLog,
  ConnectionStatusType,
} from '@/lib/mock-offline-data';
import { OfflineHeader } from '@/components/offline/offline-header';
import { SyncHistoryTable } from '@/components/offline/sync-history-table';
import { OfflineSummaryCard } from '@/components/offline/offline-summary-card';
import { History, CheckCircle2, AlertCircle, ArrowUpRight, ArrowDownLeft, Filter } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function SyncHistoryPage() {
  const [connectionStatus, setConnectionStatus] = useState<ConnectionStatusType>('online');
  const [logs, setLogs] = useState<SyncHistoryLog[]>(mockSyncHistory);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState<string>('All');
  const [selectedStatus, setSelectedStatus] = useState<string>('All');

  const filteredLogs = useMemo(() => {
    return logs.filter((log) => {
      if (
        searchQuery &&
        !log.summary.toLowerCase().includes(searchQuery.toLowerCase()) &&
        !log.triggeredBy.toLowerCase().includes(searchQuery.toLowerCase()) &&
        !log.id.toLowerCase().includes(searchQuery.toLowerCase())
      ) {
        return false;
      }
      if (selectedType !== 'All' && log.type !== selectedType) {
        return false;
      }
      if (selectedStatus !== 'All' && log.status !== selectedStatus) {
        return false;
      }
      return true;
    });
  }, [logs, searchQuery, selectedType, selectedStatus]);

  const totalUploaded = logs.reduce((acc, curr) => acc + curr.recordsUploaded, 0);
  const totalDownloaded = logs.reduce((acc, curr) => acc + curr.recordsDownloaded, 0);
  const successCount = logs.filter((l) => l.status === 'Success').length;

  return (
    <div className="space-y-6 max-w-7xl mx-auto p-4 sm:p-6 lg:p-8">
      <OfflineHeader
        title="Synchronization Execution History"
        description="Audit logs of past automatic, manual, and scheduled background sync jobs including data payload stats."
        currentTab="history"
        status={connectionStatus}
        pendingCount={0}
        onStatusChange={setConnectionStatus}
      />

      {/* Summary Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <OfflineSummaryCard
          title="Total Sync Runs"
          value={logs.length}
          subtitle="Audit Job Executions"
          icon={History}
          colorScheme="blue"
        />

        <OfflineSummaryCard
          title="Success Rate"
          value={`${Math.round((successCount / logs.length) * 100)}%`}
          subtitle={`${successCount} of ${logs.length} Runs Passed`}
          icon={CheckCircle2}
          colorScheme="emerald"
        />

        <OfflineSummaryCard
          title="Records Uploaded"
          value={totalUploaded}
          subtitle="Client to Server Mutations"
          icon={ArrowUpRight}
          colorScheme="purple"
        />

        <OfflineSummaryCard
          title="Records Downloaded"
          value={totalDownloaded}
          subtitle="Server to Client Pulls"
          icon={ArrowDownLeft}
          colorScheme="amber"
        />
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <input
              type="text"
              placeholder="Search log summary, user, or ID..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 rounded-xl text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-medium focus:ring-2 focus:ring-emerald-500 focus:outline-none"
            />
            <Filter className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          </div>

          <Button
            size="sm"
            variant="outline"
            onClick={() => {
              setSearchQuery('');
              setSelectedType('All');
              setSelectedStatus('All');
            }}
            className="text-xs h-9 font-semibold text-slate-600"
          >
            Reset Filters
          </Button>
        </div>

        <div className="flex items-center gap-3 flex-wrap pt-2 border-t border-slate-100 dark:border-slate-800 text-xs">
          <div className="flex items-center gap-1.5">
            <span className="font-bold text-slate-500">Sync Type:</span>
            <select
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
              className="px-2.5 py-1 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-semibold text-slate-900 dark:text-white"
            >
              <option value="All">All Types</option>
              <option value="Automatic">Automatic</option>
              <option value="Manual">Manual</option>
              <option value="Scheduled">Scheduled</option>
            </select>
          </div>

          <div className="flex items-center gap-1.5">
            <span className="font-bold text-slate-500">Status:</span>
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="px-2.5 py-1 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-semibold text-slate-900 dark:text-white"
            >
              <option value="All">All Statuses</option>
              <option value="Success">Success</option>
              <option value="Partial">Partial</option>
              <option value="Failed">Failed</option>
            </select>
          </div>
        </div>
      </div>

      {/* Main Table */}
      <SyncHistoryTable logs={filteredLogs} />
    </div>
  );
}
