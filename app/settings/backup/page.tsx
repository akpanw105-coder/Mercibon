'use client';

import React, { useState } from 'react';
import { SettingsHeader } from '@/components/settings/settings-header';
import { SettingsSidebar } from '@/components/settings/settings-sidebar';
import { SettingsSection } from '@/components/settings/settings-section';
import { BackupCard } from '@/components/settings/backup-card';
import { mockBackupHistory, BackupHistoryItem } from '@/lib/mock-settings-data';
import { Database, Download, RefreshCw, CheckCircle2, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function BackupSettingsPage() {
  const [backups, setBackups] = useState<BackupHistoryItem[]>(mockBackupHistory);
  const [isBackingUp, setIsBackingUp] = useState(false);

  const handleManualBackup = () => {
    setIsBackingUp(true);
    setTimeout(() => {
      const newBackup: BackupHistoryItem = {
        id: `BAK-${new Date().toISOString().slice(0, 10)}`,
        date: 'Just Now (Manual Backup)',
        size: '18.6 MB',
        type: 'Manual',
        status: 'Success',
        recordsCount: 14950,
        downloadUrl: '#',
      };
      setBackups([newBackup, ...backups]);
      setIsBackingUp(false);
    }, 1500);
  };

  const handleRestore = (id: string) => {
    alert(`Mock Database Restoration completed successfully for backup snapshot ${id}.`);
  };

  return (
    <div className="space-y-6">
      <SettingsHeader
        title="Backup & Data Restoration"
        description="Trigger instant database snapshots, configure automated daily backups, export JSON/CSV data files, and restore snapshots."
        actionButton={
          <Button
            onClick={handleManualBackup}
            disabled={isBackingUp}
            className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs h-9 px-4"
          >
            {isBackingUp ? (
              <>
                <RefreshCw className="w-4 h-4 mr-1.5 animate-spin" /> Creating Backup...
              </>
            ) : (
              <>
                <Database className="w-4 h-4 mr-1.5" /> Backup Database Now
              </>
            )}
          </Button>
        }
      />

      <div className="flex flex-col lg:flex-row gap-6">
        <SettingsSidebar />

        <div className="flex-1 space-y-6">
          {/* Info Banner */}
          <div className="bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 p-4 rounded-2xl text-xs font-medium text-emerald-900 dark:text-emerald-200 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
              <span>
                Automated daily backup schedule is <strong>ACTIVE</strong>. Last successful snapshot created at 23:59 WAT.
              </span>
            </div>
            <span className="font-mono text-[10px] font-bold bg-emerald-200 dark:bg-emerald-900 px-2 py-0.5 rounded shrink-0">
              Cloud Snapshot Ready
            </span>
          </div>

          {/* Backup History */}
          <SettingsSection title="System Backup Snapshots History">
            <div className="space-y-3">
              {backups.map((item) => (
                <BackupCard key={item.id} item={item} onRestore={handleRestore} />
              ))}
            </div>
          </SettingsSection>
        </div>
      </div>
    </div>
  );
}
