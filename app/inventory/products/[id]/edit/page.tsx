'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { DashboardShell } from '@/components/layout/DashboardShell';
import { PageContainer } from '@/components/layout/PageContainer';
import { InventoryHeader } from '@/components/inventory/inventory-header';
import { ProductForm, type ProductFormInitialData } from '@/components/inventory/product-form';
import { getProductDetail } from '@/lib/inventory-actions';
import { AlertTriangle, Loader2 } from 'lucide-react';

export default function EditProductPage() {
  const params = useParams();
  const productId = params?.id as string;

  const [initialData, setInitialData] = useState<ProductFormInitialData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError('');

    getProductDetail(productId)
      .then((result) => {
        if (cancelled) return;
        if (result.error) {
          setError(result.error.message);
          return;
        }
        const product = result.data;
        setInitialData({
          id: product.id,
          name: product.name,
          code: product.sku,
          categoryId: product.categoryId,
          brand: product.brand ?? '',
          description: product.description ?? '',
          baseUnit: product.baseUnit,
          costPrice: product.buyingPrice,
          sellingPrice: product.sellingPrice,
          openingQuantity: product.availableQuantity,
          reorderLevel: product.reorderLevel,
          supplier: product.supplier ?? '',
          notes: product.notes ?? '',
          sellingUnits: product.sellingUnits.map((unit) => ({
            unit_name: unit.unitName,
            conversion_factor: unit.conversionFactor,
            selling_price: unit.sellingPrice,
            is_default_selling_unit: unit.isBaseUnit,
          })),
        });
      })
      .catch(() => {
        if (!cancelled) setError('Failed to load the product.');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [productId]);

  return (
    <DashboardShell pageTitle="Edit Product">
      <PageContainer
        title="Edit Commodity Product"
        description="Update product details, costs, retail prices, and multi-unit breakdown"
      >
        <div className="space-y-6">
          <InventoryHeader
            title="Edit Product"
            description="Update product details, wholesale buying cost, retail selling prices, and multi-unit breakdown."
            backHref="/inventory/products"
            actionButtons={null}
          />

          {loading ? (
            <div className="bg-white rounded-2xl p-10 border border-slate-200/80 text-center">
              <Loader2 className="w-6 h-6 text-emerald-600 animate-spin mx-auto" />
              <p className="text-xs text-slate-500 font-bold mt-3">Loading product details...</p>
            </div>
          ) : error || !initialData ? (
            <div className="bg-white rounded-2xl p-10 border border-slate-200/80 text-center space-y-3">
              <AlertTriangle className="w-8 h-8 text-amber-500 mx-auto" />
              <p className="text-sm font-bold text-slate-800">{error || 'Product not found.'}</p>
              <Link
                href="/inventory/products"
                className="inline-block px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-colors"
              >
                Back to Product Catalog
              </Link>
            </div>
          ) : (
            <ProductForm initialData={initialData} isEdit />
          )}
        </div>
      </PageContainer>
    </DashboardShell>
  );
}
