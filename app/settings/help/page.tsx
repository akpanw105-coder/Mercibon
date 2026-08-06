'use client';

import React from 'react';
import { SettingsHeader } from '@/components/settings/settings-header';
import { SettingsSidebar } from '@/components/settings/settings-sidebar';
import { HelpCard } from '@/components/settings/help-card';
import { FaqCard } from '@/components/settings/faq-card';
import { KeyboardShortcutsCard } from '@/components/settings/keyboard-shortcuts-card';

export default function HelpSettingsPage() {
  return (
    <div className="space-y-6">
      <SettingsHeader
        title="Help Center & Keyboard Shortcuts"
        description="Access training manuals, system FAQs, contact admin support, and view keyboard navigation shortcuts for POS operations."
      />

      <div className="flex flex-col lg:flex-row gap-6">
        <SettingsSidebar />

        <div className="flex-1 space-y-6">
          {/* Quick Help Cards */}
          <HelpCard />

          {/* Keyboard Shortcuts */}
          <KeyboardShortcutsCard />

          {/* FAQ Accordion */}
          <FaqCard />
        </div>
      </div>
    </div>
  );
}
