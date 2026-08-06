'use client';

import React from 'react';
import { DashboardShell } from '@/components/layout/DashboardShell';
import { CustomerForm } from '@/components/customers/customer-form';

export default function NewCustomerPage() {
  return (
    <DashboardShell pageTitle="New Customer Registration">
      <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto">
        <CustomerForm />
      </div>
    </DashboardShell>
  );
}
