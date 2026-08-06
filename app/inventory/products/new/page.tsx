'use client';

import React from 'react';
import { DashboardShell } from '@/components/layout/DashboardShell';
import { PageContainer } from '@/components/layout/PageContainer';
import { InventoryHeader } from '@/components/inventory/inventory-header';
import { ProductForm } from '@/components/inventory/product-form';

export default function NewProductPage() {
  return (
    <DashboardShell pageTitle="Register New Product">
      <PageContainer
        title="Register New Commodity"
        description="Add a new trade product to Mercibon Ventures catalog"
      >
        <div className="space-y-6">
          <InventoryHeader
            title="Add New Product"
            description="Enter product details, wholesale buying cost, retail selling prices, and multi-unit breakdown."
            backHref="/inventory/products"
            actionButtons={null}
          />

          <ProductForm isEdit={false} />
        </div>
      </PageContainer>
    </DashboardShell>
  );
}
