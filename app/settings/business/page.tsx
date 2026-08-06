'use client';

import React, { useState } from 'react';
import { SettingsHeader } from '@/components/settings/settings-header';
import { SettingsSidebar } from '@/components/settings/settings-sidebar';
import { SettingsSection } from '@/components/settings/settings-section';
import { SettingsGroup } from '@/components/settings/settings-group';
import { InputSetting } from '@/components/settings/input-setting';
import { SelectSetting } from '@/components/settings/select-setting';
import { ToggleSetting } from '@/components/settings/toggle-setting';
import { BusinessProfileCard } from '@/components/settings/business-profile-card';
import { BranchCard } from '@/components/settings/branch-card';
import { initialBusinessConfig, mockBranches, BusinessConfig } from '@/lib/mock-settings-data';
import { Building2, Save, MapPin, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function BusinessSettingsPage() {
  const [config, setConfig] = useState<BusinessConfig>(initialBusinessConfig);
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="space-y-6">
      <SettingsHeader
        title="Business Profile & Branch Depots"
        description="Manage company registration details, VAT tax parameters, primary currency, receipt headers, and depot locations."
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
                <Save className="w-4 h-4 mr-1.5" /> Save Changes
              </>
            )}
          </Button>
        }
      />

      <div className="flex flex-col lg:flex-row gap-6">
        <SettingsSidebar />

        <div className="flex-1 space-y-6">
          {/* Live Business Card */}
          <BusinessProfileCard config={config} />

          {/* Business Information Form */}
          <SettingsSection title="Enterprise Registration Details">
            <SettingsGroup>
              <InputSetting
                title="Business Name"
                description="Legal entity name printed on official receipts and invoices."
                value={config.name}
                onChange={(val) => setConfig({ ...config, name: val })}
              />
              <InputSetting
                title="Business Owner / MD"
                description="Primary executive officer responsible for operations."
                value={config.ownerName}
                onChange={(val) => setConfig({ ...config, ownerName: val })}
              />
              <InputSetting
                title="RC Registration Number"
                description="CAC Corporate Affairs Commission RC or BN number."
                value={config.rcNumber}
                onChange={(val) => setConfig({ ...config, rcNumber: val })}
              />
              <InputSetting
                title="Business Email Address"
                description="Primary correspondence email for customer invoices."
                type="email"
                value={config.email}
                onChange={(val) => setConfig({ ...config, email: val })}
              />
              <InputSetting
                title="Primary Phone Contact"
                description="Main line printed on customer thermal receipts."
                value={config.phone}
                onChange={(val) => setConfig({ ...config, phone: val })}
              />
            </SettingsGroup>
          </SettingsSection>

          {/* Tax & Financial Parameters */}
          <SettingsSection title="Tax & Currency Settings">
            <SettingsGroup>
              <ToggleSetting
                title="Enable VAT on POS Sales"
                description="Automatically apply Value Added Tax to retail & wholesale orders."
                checked={config.vatEnabled}
                onCheckedChange={(val) => setConfig({ ...config, vatEnabled: val })}
              />
              <InputSetting
                title="VAT Tax Percentage (%)"
                description="Standard Nigerian statutory VAT rate (Default 7.5%)."
                type="number"
                value={config.taxRate}
                onChange={(val) => setConfig({ ...config, taxRate: parseFloat(val) || 0 })}
              />
              <InputSetting
                title="TIN Tax Identification Number"
                description="Federal Inland Revenue Service (FIRS) tax ID."
                value={config.tinNumber}
                onChange={(val) => setConfig({ ...config, tinNumber: val })}
              />
              <SelectSetting
                title="Primary Reporting Currency"
                description="Base currency for inventory valuation and ledger reports."
                value={config.currencyCode}
                onChange={(val) => setConfig({ ...config, currencyCode: val })}
                options={['NGN', 'USD', 'EUR', 'GBP', 'GHS']}
              />
            </SettingsGroup>
          </SettingsSection>

          {/* Registered Branch Depots */}
          <SettingsSection title="Registered Branch Depots & Outlets">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {mockBranches.map((branch) => (
                <BranchCard key={branch.id} branch={branch} />
              ))}
            </div>
          </SettingsSection>
        </div>
      </div>
    </div>
  );
}
