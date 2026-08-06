'use client';

import React from 'react';
import { PurchaseHeader } from '@/components/purchases/purchase-header';
import { PurchaseForm } from '@/components/purchases/purchase-form';

export default function NewPurchasePage() {
  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
      <PurchaseHeader
        title="Create Purchase Order"
        description="Issue a new purchase order to a registered supplier with Nigerian trade units."
        backHref="/purchases"
        currentTab="new"
      />
      <PurchaseForm />
    </div>
  );
}
