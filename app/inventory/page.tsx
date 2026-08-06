'use client';

import React, { useEffect, useState } from 'react';
import { DashboardShell } from '@/components/layout/DashboardShell';
import { PageContainer } from '@/components/layout/PageContainer';
import { InventoryHeader } from '@/components/inventory/inventory-header';
import { InventorySummary } from '@/components/inventory/inventory-summary';
import { ReorderAlert } from '@/components/inventory/reorder-alert';
import { ProductTable } from '@/components/inventory/product-table';
import { CategoryCard, type CategoryCardView } from '@/components/inventory/category-card';
import { StockMovementTable } from '@/components/inventory/stock-movement-table';
import { InventoryExportButton } from '@/components/inventory/inventory-export-button';
import { IntelligenceOverview } from '@/components/inventory/intelligence-overview';
import { ReorderIntelligence } from '@/components/inventory/reorder-intelligence';
import { StockRiskPanel } from '@/components/inventory/stock-risk';
import { MovementAudit } from '@/components/inventory/movement-audit';
import { ValidationReport } from '@/components/inventory/validation-report';
import {
  getInventoryList,
  getInventorySummary,
  getCategoryList,
  getInventoryMovements,
  getInventoryIntelligence,
} from '@/lib/inventory-actions';
import type {
  InventoryItemView,
  InventoryMovementView,
  InventorySummaryView,
} from '@/lib/inventory-view';
import type { InventoryIntelligenceView } from '@/lib/inventory-intelligence';
import type { CategoryStatsRow } from '@/lib/repositories';
import type { ProductListItem } from '@/components/inventory/product-view';
import Link from 'next/link';
import { ArrowRight, Package, Loader2 } from 'lucide-react';

const IMAGE_PLACEHOLDER = '📦';

function deriveCategoryCode(name: string): string {
  const firstWord = name.replace(/[^a-zA-Z0-9 ]/g, '').split(/\s+/)[0] || 'CAT';
  return firstWord.slice(0, 3).toUpperCase() || 'CAT';
}

function toCategoryCardView(category: CategoryStatsRow): CategoryCardView {
  return {
    id: category.id,
    name: category.name,
    code: deriveCategoryCode(category.name),
    description: category.description,
    productCount: category.productCount,
    totalStockQuantity: category.totalStockQuantity.toLocaleString(),
    totalInventoryValue: category.totalInventoryValue,
  };
}

function toProductListItem(item: InventoryItemView): ProductListItem {
  return {
    id: item.id,
    name: item.name,
    sku: item.sku,
    category: item.category,
    brand: item.brand,
    description: null,
    baseUnit: item.baseUnit,
    availableQuantity: item.currentStock,
    buyingPrice: item.costPrice,
    sellingPrice: item.sellingPrice,
    reorderLevel: item.reorderLevel,
    stockStatus: item.stockStatus,
    imagePlaceholder: IMAGE_PLACEHOLDER,
    sellingUnits: item.sellingUnits.map((unit) => ({ unitName: unit.unitName })),
    inventoryValue: item.inventoryValue,
  };
}

export default function InventoryDashboardPage() {
  const [products, setProducts] = useState<ProductListItem[]>([]);
  const [summary, setSummary] = useState<InventorySummaryView | null>(null);
  const [categories, setCategories] = useState<CategoryStatsRow[]>([]);
  const [recentMovements, setRecentMovements] = useState<InventoryMovementView[]>([]);
  const [intelligence, setIntelligence] = useState<InventoryIntelligenceView | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError('');

    Promise.all([
      getInventoryList({ page: 1, pageSize: 100 }),
      getInventorySummary(),
      getCategoryList(),
      getInventoryMovements({ page: 1, pageSize: 4 }),
      getInventoryIntelligence(),
    ])
      .then(([listResult, summaryResult, categoriesResult, movementsResult, intelligenceResult]) => {
        if (cancelled) return;
        const errors: string[] = [];
        if (listResult.error) {
          errors.push(listResult.error.message);
        } else {
          setProducts(listResult.data.items.map(toProductListItem));
        }
        if (summaryResult.error) {
          errors.push(summaryResult.error.message);
        } else {
          setSummary(summaryResult.data);
        }
        if (categoriesResult.error) {
          errors.push(categoriesResult.error.message);
        } else {
          setCategories(categoriesResult.data);
        }
        if (movementsResult.error) {
          errors.push(movementsResult.error.message);
        } else {
          setRecentMovements(movementsResult.data.items);
        }
        if (intelligenceResult.error) {
          errors.push(intelligenceResult.error.message);
        } else {
          setIntelligence(intelligenceResult.data);
        }
        setError(errors.join(' '));
      })
      .catch(() => {
        if (!cancelled) setError('Failed to load the inventory dashboard.');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const topCategories = categories.slice(0, 4);
  const featuredProducts = products.slice(0, 5);
  const totalProducts = summary?.totalProducts ?? products.length;
  const categoryCount = summary?.totalCategories ?? categories.length;

  return (
    <DashboardShell pageTitle="Inventory Management Dashboard">
      <PageContainer title="Inventory Management Overview" description="Depot stock levels, product catalog valuation, and restock alerts">
        <div className="space-y-6">
          {/* Header */}
          <InventoryHeader
            title="Depot Inventory & Stock Control"
            description="Manage staple commodities (Eggs, Garri, Rice, Beans, Crayfish, Palm Oil, Groundnut Oil) across retail and wholesale trade units."
          />

          {loading ? (
            <div className="bg-white rounded-2xl p-10 border border-slate-200/80 text-center">
              <Loader2 className="w-6 h-6 text-emerald-600 animate-spin mx-auto" />
              <p className="text-xs text-slate-500 font-bold mt-3">Loading inventory overview...</p>
            </div>
          ) : (
            <>
              {error && (
                <div className="bg-rose-50 border border-rose-200 text-rose-800 rounded-2xl px-4 py-3 text-xs font-bold">
                  {error}
                </div>
              )}

              {/* Reorder Warnings */}
              <ReorderAlert products={products} />

              {/* High-Level Inventory KPIs */}
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-3">
                  <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Inventory Snapshot Metrics
                  </h2>
                  <InventoryExportButton />
                </div>
                <InventorySummary
                  products={products}
                  totalProducts={totalProducts}
                  categoryCount={categoryCount}
                />
              </div>

              {intelligence && (
                <>
                  {/* Module 5C — Reorder Intelligence */}
                  <ReorderIntelligence recommendations={intelligence.reorderRecommendations} />

                  {/* Module 5C — Valuation, stock health & category breakdown */}
                  <IntelligenceOverview intelligence={intelligence} />

                  {/* Module 5C — Product velocity / risk */}
                  <StockRiskPanel intelligence={intelligence} />

                  {/* Module 5C — Movement & turnover audit */}
                  <MovementAudit intelligence={intelligence} />

                  {/* Module 5C — Data-quality validation */}
                  <ValidationReport report={intelligence.validation} />
                </>
              )}

              {/* Product Directory Highlights */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Package className="w-5 h-5 text-emerald-600" />
                    <h2 className="text-sm font-bold text-slate-900 tracking-tight">
                      Primary Trade Commodities
                    </h2>
                  </div>
                  <Link
                    href="/inventory/products"
                    className="text-xs font-bold text-emerald-700 hover:text-emerald-800 hover:underline flex items-center gap-1"
                  >
                    <span>View All {totalProducts} Catalog Products</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>

                <ProductTable products={featuredProducts} />
              </div>

              {/* Top Commodity Categories */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-bold text-slate-900 tracking-tight">
                    Featured Trade Categories
                  </h2>
                  <Link
                    href="/inventory/categories"
                    className="text-xs font-bold text-emerald-700 hover:text-emerald-800 hover:underline flex items-center gap-1"
                  >
                    <span>View All {categoryCount} Categories</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {topCategories.map((cat) => (
                    <CategoryCard key={cat.id} category={toCategoryCardView(cat)} />
                  ))}
                </div>
              </div>

              {/* Recent Stock Movement Log */}
              <StockMovementTable movements={recentMovements} />
            </>
          )}
        </div>
      </PageContainer>
    </DashboardShell>
  );
}
