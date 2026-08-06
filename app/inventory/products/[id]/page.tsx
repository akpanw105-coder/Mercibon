'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { DashboardShell } from '@/components/layout/DashboardShell';
import { PageContainer } from '@/components/layout/PageContainer';
import { InventoryHeader } from '@/components/inventory/inventory-header';
import { StockBadge } from '@/components/inventory/stock-badge';
import { QuantityDisplay } from '@/components/inventory/quantity-display';
import { UnitConversionCard } from '@/components/inventory/unit-conversion-card';
import { StockMovementTable } from '@/components/inventory/stock-movement-table';
import { getProductDetail, deleteProduct, getInventoryMovements } from '@/lib/inventory-actions';
import type { ProductView } from '@/components/inventory/product-view';
import type { InventoryMovementView } from '@/lib/inventory-view';
import {
  Edit3,
  Trash2,
  Truck,
  ShoppingBag,
  AlertTriangle,
  Loader2,
  RefreshCw,
  Info,
  X,
} from 'lucide-react';

export default function ProductDetailPage() {
  const params = useParams();
  const router = useRouter();
  const productId = params?.id as string;

  const [product, setProduct] = useState<ProductView | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deleting, setDeleting] = useState(false);

  const [movements, setMovements] = useState<InventoryMovementView[]>([]);
  const [movementsLoading, setMovementsLoading] = useState(true);
  const [movementsError, setMovementsError] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError('');

    getProductDetail(productId)
      .then((result) => {
        if (cancelled) return;
        if (result.error) {
          setError(result.error.message);
        } else {
          setProduct(result.data);
        }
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

  const loadMovements = () => {
    setMovementsLoading(true);
    setMovementsError('');
    getInventoryMovements({ productId, pageSize: 100 })
      .then((result) => {
        if (result.error) {
          setMovementsError(result.error.message);
          setMovements([]);
        } else {
          setMovements(result.data.items);
        }
      })
      .catch(() => {
        setMovementsError('Failed to load stock movements.');
        setMovements([]);
      })
      .finally(() => setMovementsLoading(false));
  };

  useEffect(() => {
    loadMovements();
  }, [productId]);

  const handleDelete = async () => {
    if (!product) return;
    const confirmed = window.confirm(
      `Delete "${product.name}"? The product will be removed from the catalog (historic records are kept).`,
    );
    if (!confirmed) return;

    setDeleting(true);
    const result = await deleteProduct(productId);
    setDeleting(false);
    if (result.error) {
      setError(result.error.message);
      return;
    }
    router.push('/inventory/products');
  };

  if (loading) {
    return (
      <DashboardShell pageTitle="Product Details">
        <PageContainer title="Loading Product..." description="Fetching product details">
          <div className="bg-white rounded-2xl p-10 border border-slate-200/80 text-center">
            <Loader2 className="w-6 h-6 text-emerald-600 animate-spin mx-auto" />
            <p className="text-xs text-slate-500 font-bold mt-3">Loading product details...</p>
          </div>
        </PageContainer>
      </DashboardShell>
    );
  }

  if (error || !product) {
    return (
      <DashboardShell pageTitle="Product Not Found">
        <PageContainer title="Product Not Found" description="The requested product could not be loaded">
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
        </PageContainer>
      </DashboardShell>
    );
  }

  const recentSales = movements
    .filter((m) => m.type === 'SALE')
    .slice(0, 3)
    .map((m) => ({
      invoiceNo: m.referenceId ?? m.id,
      customer: m.reason ?? 'Cash Sale',
      qty: `${Math.abs(m.quantityDelta)} ${m.baseUnit}`,
      amount: `₦${(Math.abs(m.quantityDelta) * (m.unitCost ?? product.buyingPrice)).toLocaleString()}`,
      date: m.dateLabel,
    }));

  const recentPurchases = movements
    .filter((m) => m.type === 'PURCHASE_INTAKE')
    .slice(0, 3)
    .map((m) => ({
      poNo: m.referenceId ?? m.id,
      supplier: m.reason ?? product.supplier ?? '—',
      qty: `${m.quantityDelta} ${m.baseUnit}`,
      totalCost: `₦${(m.quantityDelta * (m.unitCost ?? product.buyingPrice)).toLocaleString()}`,
      date: m.dateLabel,
    }));

  return (
    <DashboardShell pageTitle={`Product: ${product.name}`}>
      <PageContainer
        title={product.name}
        description={`Detailed stock inspection and trade metrics for SKU ${product.sku}`}
      >
        <div className="space-y-6">
          <InventoryHeader
            title={product.name}
            description={`Category: ${product.category} • Brand: ${product.brand ?? '—'} • SKU: ${product.sku}`}
            backHref="/inventory/products"
            actionButtons={
              <div className="flex items-center gap-2">
                <Link
                  href={`/inventory/products/${product.id}/edit`}
                  className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-colors flex items-center gap-1.5"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>Edit Product</span>
                </Link>
                <button
                  type="button"
                  onClick={handleDelete}
                  disabled={deleting}
                  className="px-3.5 py-2 bg-slate-100 hover:bg-rose-50 hover:text-rose-600 text-slate-800 rounded-xl text-xs font-bold transition-colors flex items-center gap-1.5 disabled:opacity-50"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>{deleting ? 'Deleting...' : 'Delete'}</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setNotice(
                      'Stock intake is recorded from the Purchases module — open a purchase order and use Receive Stock to post inventory arrivals.',
                    )
                  }
                  className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-bold transition-colors flex items-center gap-1.5"
                >
                  <Truck className="w-3.5 h-3.5 text-blue-600" />
                  <span>Receive Stock</span>
                </button>
              </div>
            }
          />

          {/* Inline Notice Banner */}
          {notice && (
            <div className="bg-blue-50 border border-blue-200 text-blue-800 rounded-2xl px-4 py-3 text-xs font-bold flex items-start justify-between gap-3">
              <span className="flex items-start gap-2">
                <Info className="w-4 h-4 shrink-0 mt-0.5" />
                {notice}
              </span>
              <button
                type="button"
                onClick={() => setNotice('')}
                className="p-1 text-blue-400 hover:text-blue-700 shrink-0"
                title="Dismiss"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {/* Main Specs Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left 2 Cols: Product Profile Card */}
            <div className="lg:col-span-2 space-y-6">
              <div className="bg-white rounded-2xl p-5 sm:p-6 border border-slate-200/80 shadow-sm space-y-6">
                <div className="flex flex-col sm:flex-row items-start justify-between gap-4 border-b border-slate-100 pb-4">
                  <div className="flex items-center gap-4">
                    <div className="w-20 h-20 rounded-2xl bg-slate-100 border border-slate-200/80 flex items-center justify-center text-4xl shrink-0">
                      {product.imagePlaceholder}
                    </div>
                    <div>
                      <span className="text-xs font-mono font-bold text-slate-400 uppercase tracking-wider block">
                        SKU: {product.sku}
                      </span>
                      <h2 className="text-xl font-black text-slate-900 tracking-tight">
                        {product.name}
                      </h2>
                      <p className="text-xs font-semibold text-emerald-700 mt-0.5">
                        {product.category} • {product.brand ?? '—'}
                      </p>
                    </div>
                  </div>

                  <StockBadge status={product.stockStatus} className="text-xs px-3 py-1" />
                </div>

                <div className="space-y-2">
                  <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                    Product Overview & Specifications
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed bg-slate-50 p-3 rounded-xl border border-slate-200/60">
                    {product.description || 'No description provided for this product.'}
                  </p>
                </div>

                {/* KPI Metrics */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/70">
                    <span className="text-[10px] font-bold text-slate-400 uppercase">Current Stock</span>
                    <p className="text-lg font-black text-slate-900 mt-1">
                      {product.availableQuantity} {product.baseUnit}
                    </p>
                  </div>

                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/70">
                    <span className="text-[10px] font-bold text-slate-400 uppercase">Wholesale Cost</span>
                    <p className="text-lg font-black text-slate-900 mt-1">
                      ₦{product.buyingPrice.toLocaleString()}
                    </p>
                  </div>

                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/70">
                    <span className="text-[10px] font-bold text-slate-400 uppercase">Retail Price</span>
                    <p className="text-lg font-black text-emerald-700 mt-1">
                      ₦{product.sellingPrice.toLocaleString()}
                    </p>
                  </div>

                  <div className="p-3 bg-emerald-50/70 rounded-xl border border-emerald-200/80">
                    <span className="text-[10px] font-bold text-emerald-800 uppercase">Total Value</span>
                    <p className="text-lg font-black text-emerald-950 mt-1">
                      ₦{product.inventoryValue.toLocaleString()}
                    </p>
                  </div>
                </div>

                {/* Nigerian Multi-Unit Trade Breakdown */}
                <UnitConversionCard baseUnit={product.baseUnit} units={product.sellingUnits} />
              </div>

              {/* Product Stock Movement History */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                    Product Stock Movement History
                  </h3>
                  <Link
                    href="/inventory/stock-movements"
                    className="text-[11px] font-bold text-emerald-700 hover:text-emerald-800 hover:underline"
                  >
                    View Full Audit Trail
                  </Link>
                </div>

                {movementsLoading ? (
                  <div className="bg-white rounded-2xl p-10 border border-slate-200/80 text-center">
                    <Loader2 className="w-6 h-6 text-emerald-600 animate-spin mx-auto" />
                    <p className="text-xs text-slate-500 font-bold mt-3">
                      Loading stock movements...
                    </p>
                  </div>
                ) : movementsError ? (
                  <div className="bg-white rounded-2xl p-10 border border-slate-200/80 text-center space-y-3">
                    <AlertTriangle className="w-8 h-8 text-rose-300 mx-auto" />
                    <p className="text-xs font-bold text-slate-800">{movementsError}</p>
                    <button
                      onClick={loadMovements}
                      className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-bold transition-colors inline-flex items-center gap-1.5"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      Retry
                    </button>
                  </div>
                ) : (
                  <StockMovementTable movements={movements} />
                )}
              </div>
            </div>

            {/* Right Column: Supplier Info, Recent Sales & Purchases */}
            <div className="space-y-6">
              {/* Supplier Info Card */}
              <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm space-y-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Primary Supply Source
                </h3>
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/70 space-y-1">
                  <span className="text-xs font-bold text-slate-900 block">{product.supplier ?? '—'}</span>
                  <span className="text-[11px] text-slate-500 block">Location: Cross River Wholesale Hub</span>
                  <span className="text-[10px] text-emerald-700 font-semibold block">Verified Partner</span>
                </div>

                <div className="pt-2 text-xs space-y-1.5">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Reorder Level:</span>
                    <span className="font-bold text-slate-900">{product.reorderLevel} {product.baseUnit}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Last Catalog Update:</span>
                    <span className="font-semibold text-slate-800">{product.lastUpdated ?? '—'}</span>
                  </div>
                </div>
              </div>

              {/* Recent Sales History */}
              <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm space-y-3">
                <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                  <h3 className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                    <ShoppingBag className="w-4 h-4 text-emerald-600" />
                    <span>Recent Product Sales</span>
                  </h3>
                  <span className="text-[10px] font-bold text-slate-400">Live Ledger</span>
                </div>

                {recentSales.length === 0 ? (
                  <p className="p-3 bg-slate-50 rounded-xl border border-slate-200/60 text-xs text-slate-500">
                    No sales recorded for this product yet.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {recentSales.map((sale, i) => (
                      <div key={i} className="p-2.5 bg-slate-50 rounded-xl border border-slate-200/60 text-xs flex items-center justify-between">
                        <div>
                          <p className="font-bold text-slate-900">{sale.customer}</p>
                          <span className="text-[10px] text-slate-400">{sale.invoiceNo} • {sale.qty}</span>
                        </div>
                        <div className="text-right">
                          <span className="font-extrabold text-slate-900">{sale.amount}</span>
                          <span className="text-[10px] text-slate-400 block">{sale.date}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Recent Purchases History */}
              <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm space-y-3">
                <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                  <h3 className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                    <Truck className="w-4 h-4 text-blue-600" />
                    <span>Recent Purchase Intakes</span>
                  </h3>
                  <span className="text-[10px] font-bold text-slate-400">Live Ledger</span>
                </div>

                {recentPurchases.length === 0 ? (
                  <p className="p-3 bg-slate-50 rounded-xl border border-slate-200/60 text-xs text-slate-500">
                    No purchase intakes recorded for this product yet.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {recentPurchases.map((po, i) => (
                      <div key={i} className="p-2.5 bg-slate-50 rounded-xl border border-slate-200/60 text-xs flex items-center justify-between">
                        <div>
                          <p className="font-bold text-slate-900">{po.poNo}</p>
                          <span className="text-[10px] text-slate-400">{po.supplier}</span>
                        </div>
                        <div className="text-right">
                          <span className="font-extrabold text-slate-900">{po.totalCost}</span>
                          <span className="text-[10px] text-slate-400 block">{po.date}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </PageContainer>
    </DashboardShell>
  );
}
