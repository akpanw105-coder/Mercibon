'use client';

import React, { useState } from 'react';
import { SettingsHeader } from '@/components/settings/settings-header';
import { SettingsSidebar } from '@/components/settings/settings-sidebar';
import { SettingsSection } from '@/components/settings/settings-section';
import { SettingsGroup } from '@/components/settings/settings-group';
import { InputSetting } from '@/components/settings/input-setting';
import { SelectSetting } from '@/components/settings/select-setting';
import { ToggleSetting } from '@/components/settings/toggle-setting';
import { ReceiptPreview } from '@/components/settings/receipt-preview';
import { initialPOSConfig, initialBusinessConfig, POSConfig } from '@/lib/mock-settings-data';
import { Monitor, Save, Printer, CheckCircle2, CreditCard, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function POSSettingsPage() {
  const [pos, setPos] = useState<POSConfig>(initialPOSConfig);
  const [saved, setSaved] = useState(false);
  const [merchantProvider, setMerchantProvider] = useState('Moniepoint POS Terminal (Merchant ID: MP-88910)');
  const [autoReconcile, setAutoReconcile] = useState(true);

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="space-y-6">
      <SettingsHeader
        title="External POS Integration Settings"
        description="Configure external POS terminal providers (Moniepoint, OPay, Bank POS), daily auto-settlements, merchant IDs, and external thermal receipt templates."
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
                <Save className="w-4 h-4 mr-1.5" /> Save Integration Settings
              </>
            )}
          </Button>
        }
      />

      <div className="flex flex-col lg:flex-row gap-6">
        <SettingsSidebar />

        <div className="flex-1 space-y-6">
          {/* External POS Architecture Banner */}
          <div className="bg-slate-900 text-white rounded-2xl p-4 sm:p-5 border border-slate-800 space-y-2">
            <div className="flex items-center gap-2">
              <CreditCard className="w-5 h-5 text-emerald-400" />
              <h3 className="text-sm font-extrabold text-white">External POS Operations Overview</h3>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              Mercibon Ventures processes physical retail transactions using external POS hardware terminals at depot store counters. The RBMS handles centralized sales history recording, inventory deduction, debtor tracking, and financial reconciliation.
            </p>
          </div>

          {/* Thermal Receipt Preview */}
          <ReceiptPreview business={initialBusinessConfig} pos={pos} />

          {/* External Merchant POS Terminals */}
          <SettingsSection title="External Merchant POS Hardware & Terminals">
            <SettingsGroup>
              <SelectSetting
                title="Primary Merchant POS Hardware Provider"
                description="Active external POS terminal system deployed at retail tills."
                value={merchantProvider}
                onChange={(val) => setMerchantProvider(val)}
                options={[
                  'Moniepoint POS Terminal (Merchant ID: MP-88910)',
                  'OPay Smart POS Merchant Terminal',
                  'Palmpay Business POS Device',
                  'FirstBank / Zenith Bank POS Terminal',
                  'Manual Multi-Bank Card Terminals',
                ]}
              />
              <ToggleSetting
                title="Auto-Reconcile Daily Merchant Settlements"
                description="Automatically reconcile end-of-day bank deposits against sales ledger records."
                checked={autoReconcile}
                onCheckedChange={(val) => setAutoReconcile(val)}
              />
            </SettingsGroup>
          </SettingsSection>

          {/* Printer & Hardware Config */}
          <SettingsSection title="Receipt Printing & Layout Setup">
            <SettingsGroup>
              <SelectSetting
                title="External Thermal Receipt Printer"
                description="Selected USB or LAN ESC/POS receipt printer driver."
                value={pos.receiptPrinter}
                onChange={(val) => setPos({ ...pos, receiptPrinter: val })}
                options={[
                  'Epson TM-T88VI Thermal Receipt Printer',
                  'Xprinter XP-N160II Thermal Printer',
                  'Rongta RP80 80mm ESC/POS Printer',
                  'Standard PDF / A4 System Printer',
                ]}
              />
              <SelectSetting
                title="Receipt Paper Width"
                description="Thermal roll width size for layout rendering."
                value={pos.receiptWidth}
                onChange={(val) => setPos({ ...pos, receiptWidth: val as any })}
                options={['58mm', '80mm', 'A4 Invoice']}
              />
              <ToggleSetting
                title="Print Audit Receipts for External Sales"
                description="Automatically render physical or digital receipts for verified external transactions."
                checked={pos.autoPrintReceipt}
                onCheckedChange={(val) => setPos({ ...pos, autoPrintReceipt: val })}
              />
            </SettingsGroup>
          </SettingsSection>
        </div>
      </div>
    </div>
  );
}
