'use client';

import React, { useState } from 'react';
import {
  ConnectionStatusType,
  mockDevices,
  mockSyncQueue,
  mockSyncHistory,
  mockStorageStats,
  mockDefaultSettings,
  SyncQueueItem,
} from '@/lib/mock-offline-data';
import { OfflineHeader } from '@/components/offline/offline-header';
import { ConnectionStatus } from '@/components/offline/connection-status';
import { OfflineSummaryCard } from '@/components/offline/offline-summary-card';
import { SyncStatusCard } from '@/components/offline/sync-status-card';
import { StorageStatusCard } from '@/components/offline/storage-status-card';
import { SyncProgress } from '@/components/offline/sync-progress';
import { LastSyncCard } from '@/components/offline/last-sync-card';
import { PendingActionCard } from '@/components/offline/pending-action-card';
import { SyncSettingsCard } from '@/components/offline/sync-settings-card';
import { OfflineBanner } from '@/components/offline/offline-banner';
import {
  Wifi,
  WifiOff,
  RefreshCw,
  Clock,
  HardDrive,
  Database,
  ArrowUpRight,
  ArrowDownLeft,
  Laptop,
  UserCheck,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';

export default function OfflineDashboardPage() {
  const [connectionStatus, setConnectionStatus] = useState<ConnectionStatusType>('online');
  const [queueItems, setQueueItems] = useState<SyncQueueItem[]>(mockSyncQueue);
  const [autoSync, setAutoSync] = useState<boolean>(true);
  const [isSyncing, setIsSyncing] = useState<boolean>(false);
  const [settings, setSettings] = useState(mockDefaultSettings);
  const [bannerDismissed, setBannerDismissed] = useState(false);

  const pendingCount = queueItems.filter((i) => i.status !== 'Completed').length;
  const currentDevice = mockDevices.find((d) => d.isCurrentDevice) || mockDevices[0];
  const currentUserMock = {
    name: 'Chinedu Eze',
    role: 'Store Manager & Administrator',
    location: 'Etim Edem Park Main Store, Calabar',
  };

  const handleSyncNow = () => {
    setIsSyncing(true);
    setConnectionStatus('synchronizing');
    setTimeout(() => {
      setIsSyncing(false);
      setConnectionStatus('sync_complete');
      setTimeout(() => {
        setConnectionStatus('online');
      }, 3000);
    }, 2500);
  };

  const handleSettingChange = (key: string, value: any) => {
    setSettings((prev) => ({ ...prev, [key]: value }));
  };

  // Group queue items by module
  const moduleMap: Record<SyncQueueItem['module'], SyncQueueItem[]> = {
    'POS Sales': queueItems.filter((i) => i.module === 'POS Sales'),
    'Product Creation': queueItems.filter((i) => i.module === 'Product Creation'),
    'Inventory Adjustments': queueItems.filter((i) => i.module === 'Inventory Adjustments'),
    'Customer Payments': queueItems.filter((i) => i.module === 'Customer Payments'),
    'Supplier Payments': queueItems.filter((i) => i.module === 'Supplier Payments'),
    'Purchase Orders': queueItems.filter((i) => i.module === 'Purchase Orders'),
    'Goods Received': queueItems.filter((i) => i.module === 'Goods Received'),
    'Expense Entries': queueItems.filter((i) => i.module === 'Expense Entries'),
    'Staff Records': queueItems.filter((i) => i.module === 'Staff Records'),
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto p-4 sm:p-6 lg:p-8">
      {/* Top Banner Alert */}
      <OfflineBanner
        status={connectionStatus}
        pendingCount={pendingCount}
        onSyncNow={handleSyncNow}
        showDismiss={true}
        onDismiss={() => setBannerDismissed(true)}
      />

      {/* Main Header */}
      <OfflineHeader
        title="Offline Engine & Synchronization Control"
        description="Monitor local IndexedDB persistence, background queue status, device registries, and bandwidth synchronization rules."
        currentTab="dashboard"
        status={connectionStatus}
        pendingCount={pendingCount}
        onStatusChange={setConnectionStatus}
        onSyncNow={handleSyncNow}
      />

      {/* Connection Status Banner */}
      <ConnectionStatus
        status={connectionStatus}
        onStatusChange={setConnectionStatus}
      />

      {/* Active Sync Progress Notification when Syncing */}
      {isSyncing && (
        <SyncProgress
          currentStep={2}
          totalSteps={4}
          stepName="Uploading Outbound Sales & Inventory Mutations..."
          progressPercent={65}
          recordsProcessed={5}
          totalRecords={pendingCount}
          onCancel={() => setIsSyncing(false)}
        />
      )}

      {/* Top KPI Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <OfflineSummaryCard
          title="Unsynchronized Records"
          value={pendingCount}
          subtitle="Queued Outbound Mutations"
          icon={Clock}
          colorScheme={pendingCount > 0 ? 'amber' : 'emerald'}
          badgeText={pendingCount > 0 ? 'Action Required' : 'All Clear'}
        />

        <OfflineSummaryCard
          title="IndexedDB Storage Used"
          value={`${mockStorageStats.usedMB} MB`}
          subtitle={`Of ${mockStorageStats.totalMB} MB Max Cache`}
          icon={HardDrive}
          colorScheme="purple"
          progressPercent={Math.round((mockStorageStats.usedMB / mockStorageStats.totalMB) * 100)}
        />

        <OfflineSummaryCard
          title="Active Registered Device"
          value={currentDevice.name.split(' ')[0] + ' ' + currentDevice.name.split(' ')[1]}
          subtitle={`${currentDevice.type} • ${currentDevice.location}`}
          icon={Laptop}
          colorScheme="blue"
          badgeText="Connected"
        />

        <OfflineSummaryCard
          title="Current User Identity"
          value={currentUserMock.name}
          subtitle={`${currentUserMock.role}`}
          icon={UserCheck}
          colorScheme="slate"
        />
      </div>

      {/* Main Dashboard Two-Column Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Health & Pending Module Operations */}
        <div className="lg:col-span-2 space-y-6">
          {/* Sync Engine Health Card */}
          <SyncStatusCard
            healthScore={pendingCount > 5 ? 85 : 98}
            autoSyncEnabled={autoSync}
            onToggleAutoSync={() => setAutoSync(!autoSync)}
            onSyncNow={handleSyncNow}
            isSyncing={isSyncing}
            pendingCount={pendingCount}
            lastSyncTime="2 minutes ago (2026-08-02 10:40 AM)"
          />

          {/* Pending Business Operations by Module */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
                Pending Business Operations by Module
              </h3>
              <span className="text-xs text-slate-500 font-medium">
                {queueItems.length} Total Operations Logged
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {(Object.keys(moduleMap) as SyncQueueItem['module'][]).map((mName) => (
                <PendingActionCard
                  key={mName}
                  moduleName={mName}
                  items={moduleMap[mName]}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Storage & Last Sync Summary */}
        <div className="space-y-6">
          <LastSyncCard
            timestamp={mockSyncHistory[0].timestamp}
            triggeredBy={mockSyncHistory[0].triggeredBy}
            durationSeconds={mockSyncHistory[0].durationSeconds}
            recordsUploaded={mockSyncHistory[0].recordsUploaded}
            recordsDownloaded={mockSyncHistory[0].recordsDownloaded}
            status={mockSyncHistory[0].status}
            summary={mockSyncHistory[0].summary}
          />

          <StorageStatusCard
            storageStats={mockStorageStats}
            onClearCache={() => alert('Local cache reset requested. (Mock UI)')}
            onOptimizeStorage={() => alert('Compacting IndexedDB tables... (Mock UI)')}
          />

          <SyncSettingsCard
            settings={settings}
            onSettingChange={handleSettingChange}
            onResetDefaults={() => setSettings(mockDefaultSettings)}
          />
        </div>
      </div>
    </div>
  );
}
