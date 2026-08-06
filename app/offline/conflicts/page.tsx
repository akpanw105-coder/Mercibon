'use client';

import React, { useState } from 'react';
import { mockConflicts, ConflictItem, ConnectionStatusType } from '@/lib/mock-offline-data';
import { OfflineHeader } from '@/components/offline/offline-header';
import { ConflictCard } from '@/components/offline/conflict-card';
import { OfflineSummaryCard } from '@/components/offline/offline-summary-card';
import { GitCompare, ShieldCheck, AlertTriangle, Layers, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function ConflictResolutionPage() {
  const [connectionStatus, setConnectionStatus] = useState<ConnectionStatusType>('online');
  const [conflicts, setConflicts] = useState<ConflictItem[]>(mockConflicts);
  const [selectedModule, setSelectedModule] = useState<string>('All');

  const handleResolveConflict = (conflictId: string, choice: 'local' | 'server' | 'merged') => {
    setConflicts((prev) =>
      prev.map((c) =>
        c.id === conflictId
          ? { ...c, status: 'Resolved', resolutionChoice: choice }
          : c
      )
    );
  };

  const handleResolveAllSmartMerge = () => {
    setConflicts((prev) =>
      prev.map((c) => ({ ...c, status: 'Resolved', resolutionChoice: 'merged' }))
    );
  };

  const filteredConflicts = conflicts.filter((c) => {
    if (selectedModule !== 'All' && c.module !== selectedModule) return false;
    return true;
  });

  const unresolvedCount = conflicts.filter((c) => c.status === 'Unresolved').length;
  const resolvedCount = conflicts.filter((c) => c.status === 'Resolved').length;

  return (
    <div className="space-y-6 max-w-7xl mx-auto p-4 sm:p-6 lg:p-8">
      <OfflineHeader
        title="Synchronization Conflict Resolution"
        description="Review concurrent data modifications across multiple devices and resolve state collisions with local, server, or merged overrides."
        currentTab="conflicts"
        status={connectionStatus}
        pendingCount={unresolvedCount}
        onStatusChange={setConnectionStatus}
      />

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <OfflineSummaryCard
          title="Total Data Collisions"
          value={conflicts.length}
          subtitle="Multi-Device Concurrent Edits"
          icon={GitCompare}
          colorScheme="purple"
        />

        <OfflineSummaryCard
          title="Unresolved Conflicts"
          value={unresolvedCount}
          subtitle="Requires Manager Override"
          icon={AlertTriangle}
          colorScheme={unresolvedCount > 0 ? 'amber' : 'emerald'}
          badgeText={unresolvedCount > 0 ? 'Review Needed' : 'All Clear'}
        />

        <OfflineSummaryCard
          title="Resolved Entries"
          value={resolvedCount}
          subtitle="Reconciled & Safe To Commit"
          icon={ShieldCheck}
          colorScheme="emerald"
        />
      </div>

      {/* Action Header & Module Filters */}
      <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-slate-500">Filter Module:</span>
          <select
            value={selectedModule}
            onChange={(e) => setSelectedModule(e.target.value)}
            className="px-3 py-1.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-900 dark:text-white"
          >
            <option value="All">All Modules ({conflicts.length})</option>
            <option value="Inventory">Inventory Stock Collisions</option>
            <option value="Customer">Customer Profile Overwrites</option>
            <option value="Expense">Expense Record Mismatches</option>
            <option value="Sales">Sales Invoice Collisions</option>
          </select>
        </div>

        {unresolvedCount > 0 && (
          <Button
            size="sm"
            onClick={handleResolveAllSmartMerge}
            className="bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs h-9"
          >
            <GitCompare className="w-3.5 h-3.5 mr-1.5" />
            <span>Auto Smart Merge All Unresolved ({unresolvedCount})</span>
          </Button>
        )}
      </div>

      {/* Conflict Cards List */}
      <div className="space-y-4">
        {filteredConflicts.map((conflict) => (
          <ConflictCard
            key={conflict.id}
            conflict={conflict}
            onResolve={handleResolveConflict}
          />
        ))}

        {filteredConflicts.length === 0 && (
          <div className="p-12 text-center bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-3">
            <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto" />
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              No Synchronization Conflicts Found!
            </h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              All multi-device database mutations have been cleanly reconciled without entity collisions.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
