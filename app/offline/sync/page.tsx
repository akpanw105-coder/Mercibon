'use client';

import React, { useState, useMemo } from 'react';
import {
  mockSyncQueue,
  SyncQueueItem,
  ConnectionStatusType,
} from '@/lib/mock-offline-data';
import { OfflineHeader } from '@/components/offline/offline-header';
import { SyncQueueTable } from '@/components/offline/sync-queue-table';
import { SyncProgress } from '@/components/offline/sync-progress';
import { SearchInput } from '@/components/layout/SearchInput';
import { RefreshCw, Filter, RotateCw, Trash2, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

export default function SyncQueuePage() {
  const [connectionStatus, setConnectionStatus] = useState<ConnectionStatusType>('online');
  const [items, setItems] = useState<SyncQueueItem[]>(mockSyncQueue);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedModule, setSelectedModule] = useState<string>('All');
  const [selectedStatus, setSelectedStatus] = useState<string>('All');
  const [isProcessing, setIsProcessing] = useState(false);

  const modules = [
    'All',
    'POS Sales',
    'Product Creation',
    'Inventory Adjustments',
    'Customer Payments',
    'Supplier Payments',
    'Purchase Orders',
    'Goods Received',
    'Expense Entries',
    'Staff Records',
  ];

  const statuses = ['All', 'Pending', 'Syncing', 'Failed', 'Completed'];

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      // Search query
      if (
        searchQuery &&
        !item.description.toLowerCase().includes(searchQuery.toLowerCase()) &&
        !item.id.toLowerCase().includes(searchQuery.toLowerCase()) &&
        !item.device.toLowerCase().includes(searchQuery.toLowerCase())
      ) {
        return false;
      }
      // Module filter
      if (selectedModule !== 'All' && item.module !== selectedModule) {
        return false;
      }
      // Status filter
      if (selectedStatus !== 'All' && item.status !== selectedStatus) {
        return false;
      }
      return true;
    });
  }, [items, searchQuery, selectedModule, selectedStatus]);

  const pendingCount = items.filter((i) => i.status !== 'Completed').length;

  const handleRetryItem = (id: string) => {
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, status: 'Syncing' } : item))
    );
    setTimeout(() => {
      setItems((prev) =>
        prev.map((item) =>
          item.id === id ? { ...item, status: 'Completed', retryCount: item.retryCount + 1 } : item
        )
      );
    }, 1500);
  };

  const handleCancelItem = (id: string) => {
    if (confirm(`Are you sure you want to remove item ${id} from the outbound sync queue?`)) {
      setItems((prev) => prev.filter((item) => item.id !== id));
    }
  };

  const handleBulkSync = () => {
    setIsProcessing(true);
    setConnectionStatus('synchronizing');
    setTimeout(() => {
      setItems((prev) =>
        prev.map((item) => ({ ...item, status: 'Completed' }))
      );
      setIsProcessing(false);
      setConnectionStatus('sync_complete');
    }, 2500);
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto p-4 sm:p-6 lg:p-8">
      <OfflineHeader
        title="Outbound Mutation Sync Queue"
        description="Inspect, prioritize, and process unsynchronized local transactions before uploading to cloud server."
        currentTab="sync"
        status={connectionStatus}
        pendingCount={pendingCount}
        onStatusChange={setConnectionStatus}
        onSyncNow={handleBulkSync}
      />

      {isProcessing && (
        <SyncProgress
          currentStep={3}
          totalSteps={4}
          stepName="Processing entire mutation queue..."
          progressPercent={75}
          recordsProcessed={filteredItems.length - 2}
          totalRecords={filteredItems.length}
        />
      )}

      {/* Filter and Search Bar */}
      <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          {/* Search Field */}
          <div className="relative flex-1 max-w-md">
            <input
              type="text"
              placeholder="Search queue ID, description, or device..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 rounded-xl text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-medium focus:ring-2 focus:ring-emerald-500 focus:outline-none"
            />
            <Filter className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          </div>

          {/* Controls & Bulk Buttons */}
          <div className="flex items-center gap-2 flex-wrap">
            <Button
              size="sm"
              onClick={handleBulkSync}
              disabled={isProcessing || filteredItems.length === 0}
              className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs h-9"
            >
              <RefreshCw className={`w-3.5 h-3.5 mr-1.5 ${isProcessing ? 'animate-spin' : ''}`} />
              <span>Process All ({filteredItems.length})</span>
            </Button>

            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                setSearchQuery('');
                setSelectedModule('All');
                setSelectedStatus('All');
              }}
              className="text-xs h-9 font-semibold text-slate-600"
            >
              Reset Filters
            </Button>
          </div>
        </div>

        {/* Dropdown Selector Filters */}
        <div className="flex items-center gap-3 flex-wrap pt-2 border-t border-slate-100 dark:border-slate-800 text-xs">
          <div className="flex items-center gap-1.5">
            <span className="font-bold text-slate-500">Module:</span>
            <select
              value={selectedModule}
              onChange={(e) => setSelectedModule(e.target.value)}
              className="px-2.5 py-1 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-semibold text-slate-900 dark:text-white"
            >
              {modules.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-1.5">
            <span className="font-bold text-slate-500">Status:</span>
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="px-2.5 py-1 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-semibold text-slate-900 dark:text-white"
            >
              {statuses.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Main Queue Table Component */}
      {filteredItems.length > 0 ? (
        <SyncQueueTable
          items={filteredItems}
          onRetryItem={handleRetryItem}
          onCancelItem={handleCancelItem}
          onBulkSync={handleBulkSync}
        />
      ) : (
        <div className="p-12 text-center bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-3">
          <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto" />
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            Queue Is Completely Synced!
          </h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            There are no pending outbound mutations matching your current filter criteria.
          </p>
        </div>
      )}
    </div>
  );
}
