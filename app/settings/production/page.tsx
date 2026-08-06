'use client';

import React from 'react';
import { SettingsHeader } from '@/components/settings/settings-header';
import { SettingsSidebar } from '@/components/settings/settings-sidebar';
import { ProductionChecklist } from '@/components/settings/production-checklist';
import { mockProductionChecklist } from '@/lib/mock-settings-data';
import { CheckCircle2, ShieldCheck } from 'lucide-react';

export default function ProductionReadinessPage() {
  return (
    <div className="space-y-6">
      <SettingsHeader
        title="Production Readiness Dashboard"
        description="Comprehensive audit checklist verifying all 14 frontend phases, UI components, Nigerian business context, and offline capabilities."
      />

      <div className="flex flex-col lg:flex-row gap-6">
        <SettingsSidebar />

        <div className="flex-1 space-y-6">
          <ProductionChecklist modules={mockProductionChecklist} />
        </div>
      </div>
    </div>
  );
}
