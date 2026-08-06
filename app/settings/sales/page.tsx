'use client';

import React, { useState } from 'react';
import { SettingsHeader } from '@/components/settings/settings-header';
import { SettingsSidebar } from '@/components/settings/settings-sidebar';
import { SettingsSection } from '@/components/settings/settings-section';
import { SettingsGroup } from '@/components/settings/settings-group';
import { InputSetting } from '@/components/settings/input-setting';
import { SelectSetting } from '@/components/settings/select-setting';
import { ToggleSetting } from '@/components/settings/toggle-setting';
import { initialSalesConfig, SalesConfig } from '@/lib/mock-settings-data';
import { Receipt, Save, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function SalesSettingsPage() {
  const [sales, setSales] = useState<SalesConfig>(initialSalesConfig);
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="space-y-6">
      <SettingsHeader
        title="Sales, Credit & Refund Policies"
        description="Configure receipt document prefixes, customer credit terms, return policy windows, and discount approval thresholds."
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
          {/* Document Prefix Rules */}
          <SettingsSection title="Document Format & Sequence Prefixes">
            <SettingsGroup>
              <InputSetting
                title="Invoice Prefix Format"
                description="Prefix added to credit sales invoice numbers."
                value={sales.invoicePrefix}
                onChange={(val) => setSales({ ...sales, invoicePrefix: val })}
              />
              <InputSetting
                title="Thermal Receipt Prefix Format"
                description="Prefix printed on customer thermal cash slips."
                value={sales.receiptPrefix}
                onChange={(val) => setSales({ ...sales, receiptPrefix: val })}
              />
              <InputSetting
                title="Quotation / Estimate Prefix Format"
                description="Prefix generated for customer wholesale price quotes."
                value={sales.quotePrefix}
                onChange={(val) => setSales({ ...sales, quotePrefix: val })}
              />
            </SettingsGroup>
          </SettingsSection>

          {/* Customer Credit & Return Rules */}
          <SettingsSection title="Customer Credit Terms & Return Policies">
            <SettingsGroup>
              <ToggleSetting
                title="Enable Store Credit Sales"
                description="Allow trusted key distributors to buy commodity bags on credit terms."
                checked={sales.allowCreditSales}
                onCheckedChange={(val) => setSales({ ...sales, allowCreditSales: val })}
              />
              <InputSetting
                title="Maximum Credit Settlement Window (Days)"
                description="Standard repayment period allowed before credit account locks."
                type="number"
                value={sales.maxCreditDays}
                onChange={(val) => setSales({ ...sales, maxCreditDays: parseInt(val) || 0 })}
              />
              <InputSetting
                title="Maximum Debt Limit per Customer (₦)"
                description="Global ceiling on outstanding debt for wholesale clients."
                type="number"
                value={sales.maxCreditAmountPerCustomer}
                onChange={(val) => setSales({ ...sales, maxCreditAmountPerCustomer: parseInt(val) || 0 })}
              />
              <InputSetting
                title="Customer Return Policy Window (Days)"
                description="Number of days after purchase when damaged goods can be returned."
                type="number"
                value={sales.returnPolicyDays}
                onChange={(val) => setSales({ ...sales, returnPolicyDays: parseInt(val) || 0 })}
              />
              <ToggleSetting
                title="Require Manager Authorization for Refunds"
                description="Require Store Manager PIN before issuing customer cash refunds."
                checked={sales.requireManagerForRefund}
                onCheckedChange={(val) => setSales({ ...sales, requireManagerForRefund: val })}
              />
              <InputSetting
                title="Manager Discount Approval Threshold (%)"
                description="Any discount above this percentage triggers a manager PIN prompt."
                type="number"
                value={sales.discountApprovalThreshold}
                onChange={(val) => setSales({ ...sales, discountApprovalThreshold: parseInt(val) || 0 })}
              />
            </SettingsGroup>
          </SettingsSection>
        </div>
      </div>
    </div>
  );
}
