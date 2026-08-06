'use client';

import React, { useState } from 'react';
import { SettingsHeader } from '@/components/settings/settings-header';
import { SettingsSidebar } from '@/components/settings/settings-sidebar';
import { NotificationCard } from '@/components/settings/notification-card';
import { mockNotificationSettings, NotificationSettingItem } from '@/lib/mock-settings-data';
import { Bell, Save, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function NotificationSettingsPage() {
  const [settings, setSettings] = useState<NotificationSettingItem[]>(mockNotificationSettings);
  const [saved, setSaved] = useState(false);

  const handleToggle = (id: string, channel: 'inApp' | 'email' | 'sms', val: boolean) => {
    setSettings(
      settings.map((item) => (item.id === id ? { ...item, [channel]: val } : item))
    );
  };

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="space-y-6">
      <SettingsHeader
        title="Notification & Alert Channels"
        description="Configure automated system alerts for low stock levels, high-value bulk sales, daily cash reconciliations, and security logins."
        actionButton={
          <Button
            onClick={handleSave}
            className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs h-9 px-4"
          >
            {saved ? (
              <>
                <CheckCircle2 className="w-4 h-4 mr-1.5" /> Saved!
              </>
            ) : (
              <>
                <Save className="w-4 h-4 mr-1.5" /> Save Preferences
              </>
            )}
          </Button>
        }
      />

      <div className="flex flex-col lg:flex-row gap-6">
        <SettingsSidebar />

        <div className="flex-1 space-y-4">
          <div className="grid grid-cols-1 gap-3">
            {settings.map((item) => (
              <NotificationCard key={item.id} item={item} onToggle={handleToggle} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
