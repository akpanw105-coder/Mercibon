'use client';

import React, { useState } from 'react';
import { mockDevices, DeviceInfo, ConnectionStatusType } from '@/lib/mock-offline-data';
import { OfflineHeader } from '@/components/offline/offline-header';
import { DeviceCard } from '@/components/offline/device-card';
import { OfflineSummaryCard } from '@/components/offline/offline-summary-card';
import { Smartphone, Monitor, ShieldCheck, Plus, RefreshCw, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function DeviceManagementPage() {
  const [connectionStatus, setConnectionStatus] = useState<ConnectionStatusType>('online');
  const [devices, setDevices] = useState<DeviceInfo[]>(mockDevices);

  const handleRemoveDevice = (deviceId: string) => {
    if (confirm('Deauthorize this device? It will lose authorization to sync with Mercibon cloud.')) {
      setDevices((prev) => prev.filter((d) => d.id !== deviceId));
    }
  };

  const handleSyncDevice = (deviceId: string) => {
    alert(`Initiating remote push sync request for device ID ${deviceId}... (Mock UI)`);
  };

  const handleRegisterDevice = () => {
    const newDev: DeviceInfo = {
      id: `DEV-00${devices.length + 1}`,
      name: `New Terminal ${devices.length + 1} (Tablet)`,
      type: 'Tablet',
      browser: 'Chrome 128.0 (Android)',
      os: 'Android 14',
      ipAddress: '192.168.1.199',
      location: 'Watt Market Annex, Calabar',
      lastSync: 'Just now',
      isCurrentDevice: false,
      status: 'Active',
    };
    setDevices((prev) => [...prev, newDev]);
  };

  const activeCount = devices.filter((d) => d.status === 'Active').length;

  return (
    <div className="space-y-6 max-w-7xl mx-auto p-4 sm:p-6 lg:p-8">
      <OfflineHeader
        title="Registered Terminals & Devices"
        description="Authorized POS cash counters, tablet scanners, and manager laptops granted offline store catalog access."
        currentTab="devices"
        status={connectionStatus}
        pendingCount={0}
        onStatusChange={setConnectionStatus}
      />

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <OfflineSummaryCard
          title="Total Registered Devices"
          value={devices.length}
          subtitle="Authorized Terminals & Laptops"
          icon={Monitor}
          colorScheme="blue"
        />

        <OfflineSummaryCard
          title="Active Online Terminals"
          value={activeCount}
          subtitle={`${activeCount} of ${devices.length} Terminals Connected`}
          icon={CheckCircle2}
          colorScheme="emerald"
        />

        <OfflineSummaryCard
          title="Security Authorization"
          value="AES-256 Token"
          subtitle="Encrypted Offline Keys"
          icon={ShieldCheck}
          colorScheme="purple"
        />
      </div>

      {/* Action Header */}
      <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
            Authorized Business Devices
          </h3>
          <p className="text-xs text-slate-500 font-medium">
            Manage terminal tokens and remote sync authorizations
          </p>
        </div>

        <Button
          size="sm"
          onClick={handleRegisterDevice}
          className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs h-9"
        >
          <Plus className="w-3.5 h-3.5 mr-1.5" />
          <span>Authorize New Device</span>
        </Button>
      </div>

      {/* Device Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {devices.map((device) => (
          <DeviceCard
            key={device.id}
            device={device}
            onRemoveDevice={handleRemoveDevice}
            onSyncDevice={handleSyncDevice}
          />
        ))}
      </div>
    </div>
  );
}
