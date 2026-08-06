'use client';

import React from 'react';
import { OfflineSettingsState } from '@/lib/mock-offline-data';
import { Settings2, Wifi, Zap, Bell, Shield, Archive, RefreshCw, Smartphone } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Button } from '@/components/ui/button';

interface SyncSettingsCardProps {
  settings: OfflineSettingsState;
  onSettingChange: (key: keyof OfflineSettingsState, value: any) => void;
  onResetDefaults?: () => void;
}

export function SyncSettingsCard({
  settings,
  onSettingChange,
  onResetDefaults,
}: SyncSettingsCardProps) {
  return (
    <Card className="border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">
      <CardHeader className="pb-3 border-b border-slate-100 dark:border-slate-800">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
              <Settings2 className="w-5 h-5" />
            </div>
            <div>
              <CardTitle className="text-base font-extrabold text-slate-900 dark:text-white">
                Offline & Sync Preferences
              </CardTitle>
              <CardDescription className="text-xs">
                Configure background queue behaviors and bandwidth rules
              </CardDescription>
            </div>
          </div>
          {onResetDefaults && (
            <Button
              variant="ghost"
              size="sm"
              onClick={onResetDefaults}
              className="text-xs text-slate-500 hover:text-slate-900"
            >
              Reset Defaults
            </Button>
          )}
        </div>
      </CardHeader>

      <CardContent className="pt-4 space-y-4 divide-y divide-slate-100 dark:divide-slate-800">
        {/* Toggle 1: Automatic Background Sync */}
        <div className="flex items-center justify-between gap-4 pt-2">
          <div className="flex items-start gap-3">
            <Zap className="w-4 h-4 text-emerald-600 mt-1 shrink-0" />
            <div>
              <h5 className="text-xs font-bold text-slate-900 dark:text-white">
                Automatic Background Sync
              </h5>
              <p className="text-[11px] text-slate-500">
                Periodically process pending outbound transactions whenever internet is detected.
              </p>
            </div>
          </div>
          <Switch
            checked={settings.autoSync}
            onCheckedChange={(checked: boolean) => onSettingChange('autoSync', checked)}
            aria-label="Toggle Automatic Background Sync"
          />
        </div>

        {/* Sync Interval Selection */}
        {settings.autoSync && (
          <div className="flex items-center justify-between gap-4 pt-3 pl-7">
            <div>
              <h5 className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                Sync Frequency Interval
              </h5>
              <p className="text-[11px] text-slate-500">How often the queue worker attempts sync.</p>
            </div>
            <select
              value={settings.syncIntervalMinutes}
              onChange={(e) => onSettingChange('syncIntervalMinutes', parseInt(e.target.value, 10))}
              className="px-2.5 py-1.5 rounded-lg text-xs font-bold border border-slate-200 bg-slate-50 dark:bg-slate-800 dark:border-slate-700 text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 focus:outline-none"
            >
              <option value={1}>Every 1 Minute</option>
              <option value={5}>Every 5 Minutes</option>
              <option value={15}>Every 15 Minutes</option>
              <option value={30}>Every 30 Minutes</option>
            </select>
          </div>
        )}

        {/* Toggle 2: Sync on Wi-Fi Only */}
        <div className="flex items-center justify-between gap-4 pt-3">
          <div className="flex items-start gap-3">
            <Wifi className="w-4 h-4 text-blue-600 mt-1 shrink-0" />
            <div>
              <h5 className="text-xs font-bold text-slate-900 dark:text-white">
                Sync on Wi-Fi Connection Only
              </h5>
              <p className="text-[11px] text-slate-500">
                Restrict sync operations to Wi-Fi networks to conserve cellular data (MTN/Airtel).
              </p>
            </div>
          </div>
          <Switch
            checked={settings.syncWifiOnly}
            onCheckedChange={(checked: boolean) => onSettingChange('syncWifiOnly', checked)}
            aria-label="Toggle Sync on Wi-Fi Only"
          />
        </div>

        {/* Toggle 3: Sync on App Startup */}
        <div className="flex items-center justify-between gap-4 pt-3">
          <div className="flex items-start gap-3">
            <RefreshCw className="w-4 h-4 text-purple-600 mt-1 shrink-0" />
            <div>
              <h5 className="text-xs font-bold text-slate-900 dark:text-white">
                Immediate Sync on Startup
              </h5>
              <p className="text-[11px] text-slate-500">
                Run immediate cloud download for fresh product prices when application launches.
              </p>
            </div>
          </div>
          <Switch
            checked={settings.syncOnStartup}
            onCheckedChange={(checked: boolean) => onSettingChange('syncOnStartup', checked)}
            aria-label="Toggle Sync on Startup"
          />
        </div>

        {/* Toggle 4: Data Compression */}
        <div className="flex items-center justify-between gap-4 pt-3">
          <div className="flex items-start gap-3">
            <Archive className="w-4 h-4 text-amber-600 mt-1 shrink-0" />
            <div>
              <h5 className="text-xs font-bold text-slate-900 dark:text-white">
                Gzip Payload Compression
              </h5>
              <p className="text-[11px] text-slate-500">
                Compress offline JSON transaction payloads before transmitting over low-bandwidth 3G.
              </p>
            </div>
          </div>
          <Switch
            checked={settings.dataCompression}
            onCheckedChange={(checked: boolean) => onSettingChange('dataCompression', checked)}
            aria-label="Toggle Data Compression"
          />
        </div>

        {/* Toggle 5: Offline Notifications */}
        <div className="flex items-center justify-between gap-4 pt-3">
          <div className="flex items-start gap-3">
            <Bell className="w-4 h-4 text-rose-600 mt-1 shrink-0" />
            <div>
              <h5 className="text-xs font-bold text-slate-900 dark:text-white">
                Offline & Sync Toasts
              </h5>
              <p className="text-[11px] text-slate-500">
                Show visual toast alerts when connectivity state changes or sync completes.
              </p>
            </div>
          </div>
          <Switch
            checked={settings.offlineNotifications}
            onCheckedChange={(checked: boolean) => onSettingChange('offlineNotifications', checked)}
            aria-label="Toggle Offline Notifications"
          />
        </div>
      </CardContent>
    </Card>
  );
}
