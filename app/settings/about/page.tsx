'use client';

import React from 'react';
import { SettingsHeader } from '@/components/settings/settings-header';
import { SettingsSidebar } from '@/components/settings/settings-sidebar';
import { AboutCard } from '@/components/settings/about-card';
import { VersionCard } from '@/components/settings/version-card';

export default function AboutSettingsPage() {
  return (
    <div className="space-y-6">
      <SettingsHeader
        title="About Mercibon Ventures RBMS"
        description="Learn about Mercibon Ventures commodity depots, technology architecture, development team credits, and license compliance."
      />

      <div className="flex flex-col lg:flex-row gap-6">
        <SettingsSidebar />

        <div className="flex-1 space-y-6">
          <AboutCard />
          <VersionCard />
        </div>
      </div>
    </div>
  );
}
