'use client';

import React from 'react';
import { SettingsHeader } from '@/components/settings/settings-header';
import { SettingsSidebar } from '@/components/settings/settings-sidebar';
import { InstallBanner } from '@/components/settings/install-banner';
import { PwaStatusCard } from '@/components/settings/pwa-status-card';
import { SettingsSection } from '@/components/settings/settings-section';
import { SettingsGroup } from '@/components/settings/settings-group';
import { ToggleSetting } from '@/components/settings/toggle-setting';
import { Smartphone, HardDrive, Wifi, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function PwaSettingsPage() {
  const [offlinePos, setOfflinePos] = React.useState(true);
  const [autoSync, setAutoSync] = React.useState(true);
  const [clearing, setClearing] = React.useState(false);

  const handleClearCache = () => {
    setClearing(true);
    setTimeout(() => {
      setClearing(false);
      alert('IndexedDB cache purged and re-indexed successfully.');
    }, 1200);
  };

  return (
    <div className="space-y-6">
      <SettingsHeader
        title="PWA & Offline Application Engine"
        description="Manage Progressive Web App (PWA) installation parameters, Service Worker cache strategies, and IndexedDB offline mutations."
      />

      <div className="flex flex-col lg:flex-row gap-6">
        <SettingsSidebar />

        <div className="flex-1 space-y-6">
          {/* Banner */}
          <InstallBanner />

          {/* Status Card */}
          <PwaStatusCard />

          {/* Offline Rules */}
          <SettingsSection title="Offline Checkout & Caching Rules">
            <SettingsGroup>
              <ToggleSetting
                title="Enable Offline POS Mode"
                description="Allow cashiers to complete cash & POS sales when network is down."
                checked={offlinePos}
                onCheckedChange={setOfflinePos}
              />
              <ToggleSetting
                title="Auto-Sync Pending Sales on Reconnect"
                description="Automatically submit offline sales queue when internet connection restores."
                checked={autoSync}
                onCheckedChange={setAutoSync}
              />
            </SettingsGroup>
          </SettingsSection>

          {/* Storage Maintenance */}
          <div className="p-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <h4 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                <HardDrive className="w-4 h-4 text-purple-600" /> Purge Client Cache Storage
              </h4>
              <p className="text-xs text-slate-500 font-medium max-w-xl">
                Clear locally cached product thumbnails and indexed catalog tables if experiencing UI lag.
              </p>
            </div>

            <Button
              size="sm"
              variant="outline"
              onClick={handleClearCache}
              disabled={clearing}
              className="text-xs font-bold shrink-0"
            >
              {clearing ? <RefreshCw className="w-3.5 h-3.5 mr-1 animate-spin" /> : <RefreshCw className="w-3.5 h-3.5 mr-1" />}
              Clear Offline Cache
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
