'use client';

import React from 'react';
import { DashboardShell } from '@/components/layout/DashboardShell';
import { SupplierForm } from '@/components/suppliers/supplier-form';

export default function NewSupplierPage() {
  return (
    <DashboardShell pageTitle="Register New Supplier">
      <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto">
        <SupplierForm />
      </div>
    </DashboardShell>
  );
}
