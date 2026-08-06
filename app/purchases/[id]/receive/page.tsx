'use client';

import React, { use, useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { getPurchaseDetail, receivePurchaseGoods } from '@/lib/purchases-actions';
import type { PurchaseView } from '@/lib/purchases-view';
import { PurchaseHeader } from '@/components/purchases/purchase-header';
import { StockReceivingCard } from '@/components/purchases/stock-receiving-card';
import { PackageCheck, AlertCircle, RefreshCw } from 'lucide-react';

export default function StockReceivingPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params);
  const orderId = resolvedParams.id;
  const router = useRouter();

  const [order, setOrder] = useState<PurchaseView | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [submitError, setSubmitError] = useState('');

  const loadOrder = useCallback(async () => {
    setIsLoading(true);
    setLoadError('');
    const result = await getPurchaseDetail(orderId);
    if (result.error) {
      setLoadError(result.error.message);
      setOrder(null);
    } else {
      setOrder(result.data);
    }
    setIsLoading(false);
  }, [orderId]);

  useEffect(() => {
    let mounted = true;
    (async () => {
      const result = await getPurchaseDetail(orderId);
      if (!mounted) {
        return;
      }
      if (result.error) {
        setLoadError(result.error.message);
        setOrder(null);
      } else {
        setOrder(result.data);
      }
      setIsLoading(false);
    })();
    return () => {
      mounted = false;
    };
  }, [orderId]);

  const handleConfirmReceiving = async (
    receivedItems: { itemId: string; qtyReceivedNow: number; batchNumber: string; expiryDate: string }[],
    notes: string,
    warehouse: string,
  ) => {
    if (!order) {
      return false;
    }
    setSubmitError('');

    const itemById = new Map(order.items.map((item) => [item.id, item]));

    const result = await receivePurchaseGoods(order.id, {
      warehouseLocation: warehouse,
      notes,
      items: receivedItems.map((item) => ({
        id: item.itemId,
        quantityReceived:
          (itemById.get(item.itemId)?.quantityReceived ?? 0) + item.qtyReceivedNow,
        batchNumber: item.batchNumber,
        expiryDate: item.expiryDate,
      })),
    });

    if (result.error) {
      setSubmitError(result.error.message);
      return false;
    }

    router.push(`/purchases/${order.id}`);
    return true;
  };

  if (isLoading) {
    return (
      <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto">
        <div className="bg-white rounded-2xl p-12 text-center border border-slate-200/80 space-y-3">
          <div className="w-12 h-12 bg-slate-100 rounded-2xl animate-pulse mx-auto" />
          <h3 className="text-sm font-black text-slate-800">Loading Stock Intake...</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            Fetching the purchase order for receiving verification.
          </p>
        </div>
      </div>
    );
  }

  if (loadError || !order) {
    return (
      <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
        <PurchaseHeader
          title="Stock Intake Verification"
          description="Log received quantities, batch numbers, and warehouse storage."
          backHref="/purchases"
          currentTab="receive"
        />
        <div className="bg-white rounded-2xl p-12 text-center border border-slate-200/80 space-y-3">
          <AlertCircle className="w-12 h-12 text-rose-300 mx-auto" />
          <h3 className="text-sm font-black text-slate-800">Could Not Load Purchase Order</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">{loadError || 'Purchase order not found.'}</p>
          <button
            onClick={loadOrder}
            className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-bold transition-colors inline-flex items-center gap-1.5"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
      <PurchaseHeader
        title={`Stock Intake Verification: ${order.poNumber}`}
        description={`Log received quantities, batch numbers, and warehouse storage for ${order.supplierName}`}
        backHref={`/purchases/${order.id}`}
        currentTab="receive"
      />

      {/* PO Summary Header */}
      <div className="p-4 rounded-xl bg-slate-900 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-lg bg-emerald-500 text-slate-950">
            <PackageCheck size={20} />
          </div>
          <div>
            <div className="font-extrabold text-sm text-emerald-400 font-mono">{order.poNumber}</div>
            <div className="text-xs text-slate-300 font-bold">{order.supplierName}</div>
          </div>
        </div>

        <div className="flex items-center gap-4 text-xs text-slate-300">
          <div>
            Order Date: <strong className="text-white">{order.orderDate}</strong>
          </div>
          <div>
            Status: <strong className="text-amber-400">{order.deliveryStatus}</strong>
          </div>
        </div>
      </div>

      {/* Inline server / validation error banner */}
      {submitError && (
        <div className="flex items-center gap-2 px-4 py-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-700">
          <AlertCircle size={15} className="shrink-0" /> {submitError}
        </div>
      )}

      {/* Stock Receiving Card Component */}
      <StockReceivingCard order={order} onConfirmReceiving={handleConfirmReceiving} />
    </div>
  );
}
