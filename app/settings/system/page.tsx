'use client';

import React from 'react';
import { SettingsHeader } from '@/components/settings/settings-header';
import { SettingsSidebar } from '@/components/settings/settings-sidebar';
import { DiagnosticCard } from '@/components/settings/diagnostic-card';
import { HealthStatusCard } from '@/components/settings/health-status-card';
import { SystemInfoCard } from '@/components/settings/system-info-card';
import { VersionCard } from '@/components/settings/version-card';
import { mockDiagnosticMetrics } from '@/lib/mock-settings-data';

export default function SystemDiagnosticsPage() {
  return (
    <div className="space-y-6">
      <SettingsHeader
        title="System Diagnostics & Health"
        description="Inspect client-side memory allocation, IndexedDB cache storage usage, offline sync engine status, and runtime environment specs."
      />

      <div className="flex flex-col lg:flex-row gap-6">
        <SettingsSidebar />

        <div className="flex-1 space-y-6">
          {/* Health Index */}
          <HealthStatusCard score={mockDiagnosticMetrics.healthScore} />

          {/* Quick Metrics */}
          <DiagnosticCard metrics={mockDiagnosticMetrics} />

          {/* System Info */}
          <SystemInfoCard metrics={mockDiagnosticMetrics} />

          {/* Version Info */}
          <VersionCard />
        </div>
      </div>
    </div>
  );
}
