'use client';

import React, { useState } from 'react';
import { SettingsHeader } from '@/components/settings/settings-header';
import { SettingsSidebar } from '@/components/settings/settings-sidebar';
import { SettingsSection } from '@/components/settings/settings-section';
import { SettingsGroup } from '@/components/settings/settings-group';
import { InputSetting } from '@/components/settings/input-setting';
import { SelectSetting } from '@/components/settings/select-setting';
import { ToggleSetting } from '@/components/settings/toggle-setting';
import { DeviceSessionCard } from '@/components/settings/device-session-card';
import { mockActiveSessions, ActiveSession } from '@/lib/mock-settings-data';
import { Shield, Save, CheckCircle2, Lock, LogOut } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function SecuritySettingsPage() {
  const [sessions, setSessions] = useState<ActiveSession[]>(mockActiveSessions);
  const [twoFactor, setTwoFactor] = useState(true);
  const [sessionTimeout, setSessionTimeout] = useState('30 Minutes');
  const [loginAlerts, setLoginAlerts] = useState(true);
  const [saved, setSaved] = useState(false);

  const handleRevoke = (id: string) => {
    setSessions(sessions.filter((s) => s.id !== id));
  };

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="space-y-6">
      <SettingsHeader
        title="Security, Passwords & Device Sessions"
        description="Monitor active login sessions, configure POS cashier PIN security, 2-factor authentication, and terminal lock timeouts."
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
                <Save className="w-4 h-4 mr-1.5" /> Save Security Rules
              </>
            )}
          </Button>
        }
      />

      <div className="flex flex-col lg:flex-row gap-6">
        <SettingsSidebar />

        <div className="flex-1 space-y-6">
          {/* Security Rules */}
          <SettingsSection title="Authentication & PIN Security">
            <SettingsGroup>
              <ToggleSetting
                title="Two-Factor Authentication (2FA) for Managers"
                description="Require SMS / Authenticator app OTP when logging in as Store Manager or Admin."
                checked={twoFactor}
                onCheckedChange={setTwoFactor}
              />
              <SelectSetting
                title="POS Terminal Inactivity Auto-Lock"
                description="Automatically lock cashier terminal screen after period of inactivity."
                value={sessionTimeout}
                onChange={setSessionTimeout}
                options={['15 Minutes', '30 Minutes', '1 Hour', 'Never (Kiosk Mode)']}
              />
              <ToggleSetting
                title="New Device Login Email Alerts"
                description="Send immediate email alert when account is accessed from unknown IP."
                checked={loginAlerts}
                onCheckedChange={setLoginAlerts}
              />
            </SettingsGroup>
          </SettingsSection>

          {/* Active Terminal Sessions */}
          <SettingsSection
            title="Active Logged-In Sessions"
            description="Manage devices currently logged into Mercibon RBMS across depots."
          >
            <div className="space-y-3">
              {sessions.map((sess) => (
                <DeviceSessionCard key={sess.id} session={sess} onRevoke={handleRevoke} />
              ))}
            </div>
          </SettingsSection>
        </div>
      </div>
    </div>
  );
}
