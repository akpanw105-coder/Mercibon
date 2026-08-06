'use client';

import React, { useState } from 'react';
import { SettingsHeader } from '@/components/settings/settings-header';
import { SettingsSidebar } from '@/components/settings/settings-sidebar';
import { SettingsSection } from '@/components/settings/settings-section';
import { SettingsGroup } from '@/components/settings/settings-group';
import { InputSetting } from '@/components/settings/input-setting';
import { SelectSetting } from '@/components/settings/select-setting';
import { ToggleSetting } from '@/components/settings/toggle-setting';
import { initialInventoryConfig, InventoryConfig } from '@/lib/mock-settings-data';
import { Boxes, Save, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function InventorySettingsPage() {
  const [inv, setInv] = useState<InventoryConfig>(initialInventoryConfig);
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="space-y-6">
      <SettingsHeader
        title="Inventory Rules & Stock Parameters"
        description="Set global low-stock alerts, SKU generator patterns, stock valuation methods (FIFO/Weighted Average), and packaging units."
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
          {/* Reorder Thresholds */}
          <SettingsSection title="Low Stock Warning & Reorder Levels">
            <SettingsGroup>
              <InputSetting
                title="Default Low Stock Threshold"
                description="Global stock count trigger for amber low-stock warnings."
                type="number"
                value={inv.lowStockThresholdDefault}
                onChange={(val) => setInv({ ...inv, lowStockThresholdDefault: parseInt(val) || 0 })}
              />
              <InputSetting
                title="Critical Stock Emergency Threshold"
                description="Trigger level for urgent out-of-stock emergency alerts."
                type="number"
                value={inv.criticalStockThreshold}
                onChange={(val) => setInv({ ...inv, criticalStockThreshold: parseInt(val) || 0 })}
              />
              <ToggleSetting
                title="Automatic Purchase Reorder Alerts"
                description="Send automated push notification to procurement manager when stock is low."
                checked={inv.autoReorderAlerts}
                onCheckedChange={(val) => setInv({ ...inv, autoReorderAlerts: val })}
              />
              <InputSetting
                title="Expiry Warning Lead Time (Days)"
                description="Notify warehouse manager N days before perishable stock expires."
                type="number"
                value={inv.expiryNoticeDays}
                onChange={(val) => setInv({ ...inv, expiryNoticeDays: parseInt(val) || 0 })}
              />
            </SettingsGroup>
          </SettingsSection>

          {/* SKU Generator & Valuation */}
          <SettingsSection title="SKU & Stock Valuation Engine">
            <SettingsGroup>
              <InputSetting
                title="Automatic SKU Barcode Generator Pattern"
                description="Format template used when creating new products automatically."
                value={inv.skuGeneratorFormat}
                onChange={(val) => setInv({ ...inv, skuGeneratorFormat: val })}
              />
              <SelectSetting
                title="Stock Valuation Accounting Method"
                description="Accounting standard used for cost of goods sold (COGS)."
                value={inv.defaultValuationMethod}
                onChange={(val) => setInv({ ...inv, defaultValuationMethod: val as any })}
                options={['Weighted Average', 'FIFO', 'LIFO']}
              />
              <SelectSetting
                title="Default Unit of Measure"
                description="Primary packaging unit preselected for new commodity products."
                value={inv.defaultUnitOfMeasure}
                onChange={(val) => setInv({ ...inv, defaultUnitOfMeasure: val as any })}
                options={['Bags', 'Cartons', 'Kgs', 'Pieces', 'Gallons']}
              />
              <ToggleSetting
                title="Auto-Categorize Uploaded Commodities"
                description="AI keyword helper for assigning categories (Grains, Oil, Provisions)."
                checked={inv.autoCategorizeItems}
                onCheckedChange={(val) => setInv({ ...inv, autoCategorizeItems: val })}
              />
            </SettingsGroup>
          </SettingsSection>
        </div>
      </div>
    </div>
  );
}
