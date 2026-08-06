'use client';

import React, { useState, use, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { getPurchaseDetail } from '@/lib/purchases-actions';
import type { PurchaseView } from '@/lib/purchases-view';
import { PurchaseHeader } from '@/components/purchases/purchase-header';
import { DeliveryStatusBadge } from '@/components/purchases/delivery-status-badge';
import { PurchaseTimeline, type PurchaseTimelineEvent } from '@/components/purchases/purchase-timeline';
import { GoodsReceivedNote } from '@/components/purchases/goods-received-note';
import { InvoicePreview } from '@/components/purchases/invoice-preview';
import { formatDateTime } from '@/lib/utils/dates';
import {
  Building2,
  Phone,
  CreditCard,
  PackageCheck,
  FileText,
  Printer,
  Layers,
  AlertCircle,
  RefreshCw,
} from 'lucide-react';

function buildTimeline(order: PurchaseView): PurchaseTimelineEvent[] {
  const events: PurchaseTimelineEvent[] = [
    {
      id: 'tl-created',
      title: 'Purchase Order Created',
      description: `${order.poNumber} generated for ${order.supplierName}`,
      date: order.createdAt ? formatDateTime(order.createdAt) : order.orderDate,
      user: 'Inventory Officer',
      status: 'completed',
    },
    {
      id: 'tl-transmitted',
      title: 'Order Transmitted to Supplier',
      description: `PO sent to ${order.supplierName}`,
      date: order.orderDate,
      user: 'Procurement',
      status: 'completed',
    },
  ];

  switch (order.deliveryStatus) {
    case 'Draft':
      events.push({
        id: 'tl-draft',
        title: 'Draft Purchase Order',
        description: 'Awaiting final authorization before transmission.',
        date: order.orderDate,
        user: 'Store Officer',
        status: 'current',
      });
      break;
    case 'Cancelled':
      events.push({
        id: 'tl-cancelled',
        title: 'Purchase Order Cancelled',
        description: 'Order cancelled and removed from the active ledger.',
        date: order.orderDate,
        user: 'Procurement',
        status: 'completed',
      });
      break;
    case 'Fully Received':
    case 'Partially Received':
      events.push({
        id: 'tl-received',
        title: 'Goods Received & GRN Issued',
        description: order.grnNumber
          ? `Generated ${order.grnNumber} and updated inventory intake.`
          : 'Stock intake recorded and verified by the store receiver.',
        date: order.grnDate || order.actualDeliveryDate || order.orderDate,
        user: 'Store Receiver',
        status: order.deliveryStatus === 'Fully Received' ? 'completed' : 'current',
      });
      if (order.deliveryStatus === 'Partially Received') {
        events.push({
          id: 'tl-balance',
          title: 'Awaiting Final Balance Intake',
          description: 'Remaining outstanding quantities pending supplier delivery.',
          date: order.expectedDeliveryDate,
          user: 'Supplier Logistics',
          status: 'upcoming',
        });
      }
      break;
    default:
      events.push({
        id: 'tl-dispatch',
        title: 'Awaiting Trailer Dispatch',
        description: 'Supplier confirmed order; dispatch scheduled.',
        date: order.expectedDeliveryDate,
        user: 'Supplier Logistics',
        status: 'current',
      });
      events.push({
        id: 'tl-intake',
        title: 'Stock Intake & Verification',
        description: 'Inspect physical count and sign Goods Received Note (GRN).',
        date: `Expected ${order.expectedDeliveryDate}`,
        user: 'Store Receiver',
        status: 'upcoming',
      });
  }

  return events;
}

export default function PurchaseDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params);
  const orderId = resolvedParams.id;

  const [order, setOrder] = useState<PurchaseView | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  const [showGRNModal, setShowGRNModal] = useState(false);
  const [showInvoiceModal, setShowInvoiceModal] = useState(false);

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

  if (isLoading) {
    return (
      <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto">
        <div className="bg-white rounded-2xl p-12 text-center border border-slate-200/80 space-y-3">
          <div className="w-12 h-12 bg-slate-100 rounded-2xl animate-pulse mx-auto" />
          <h3 className="text-sm font-black text-slate-800">Loading Purchase Order...</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            Fetching order items, financial summary, and receiving timeline.
          </p>
        </div>
      </div>
    );
  }

  if (loadError || !order) {
    return (
      <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
        <PurchaseHeader
          title="Purchase Order Details"
          description="Manage the purchase order, goods receiving note (GRN), and invoice."
          backHref="/purchases"
          currentTab="details"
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

  const timeline = buildTimeline(order);

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
      {/* Top Header */}
      <PurchaseHeader
        title={`Purchase Order: ${order.poNumber}`}
        description={`Supplier order issued on ${order.orderDate} for ${order.supplierName}`}
        backHref="/purchases"
        currentTab="details"
      />

      {/* Main PO Action Banner */}
      <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-xl bg-slate-900 text-emerald-400 font-mono text-lg font-bold">
            {order.poNumber}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base font-extrabold text-slate-900">{order.supplierName}</h2>
              <DeliveryStatusBadge status={order.deliveryStatus} size="sm" />
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Order Date: {order.orderDate} • Expected Delivery: {order.expectedDeliveryDate}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {order.deliveryStatus !== 'Fully Received' && order.deliveryStatus !== 'Cancelled' && (
            <Link
              href={`/purchases/${order.id}/receive`}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-emerald-600 text-white shadow hover:bg-emerald-700 transition-colors"
            >
              <PackageCheck size={16} /> Receive Goods
            </Link>
          )}

          <button
            onClick={() => setShowGRNModal(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-slate-100 text-slate-800 border border-slate-200 hover:bg-slate-200 transition-colors"
          >
            <FileText size={15} /> GRN Note
          </button>

          <button
            onClick={() => setShowInvoiceModal(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-slate-900 text-white hover:bg-slate-800 transition-colors"
          >
            <Printer size={15} /> PO Invoice
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column (Items & Details) */}
        <div className="lg:col-span-8 space-y-6">
          {/* Supplier Info Card */}
          <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-sm space-y-3">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-500">Supplier Overview</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-slate-700">
              <div className="flex items-start gap-2">
                <Building2 size={16} className="text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <div className="font-bold text-slate-900">{order.supplierName}</div>
                  <div className="text-[11px] text-slate-500">Contact: {order.supplierContact}</div>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <Phone size={16} className="text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <div className="font-bold text-slate-900">{order.supplierPhone}</div>
                  <div className="text-[11px] text-slate-500">{order.supplierAddress}</div>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <CreditCard size={16} className="text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <div className="font-bold text-slate-900">Terms: {order.paymentTerms}</div>
                  <div className="text-[11px] text-slate-500">Warehouse: {order.warehouseLocation}</div>
                </div>
              </div>
            </div>
          </div>

          {/* Product Items Table */}
          <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
                <Layers size={16} className="text-emerald-600" /> Ordered Items & Trade Quantities
              </h3>
              <span className="text-xs text-slate-500">{order.items.length} product lines</span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-[10px] uppercase font-bold text-slate-500">
                    <th className="py-3 px-3">Product Name</th>
                    <th className="py-3 px-3">Trade Unit</th>
                    <th className="py-3 px-3 text-center">Qty Ordered</th>
                    <th className="py-3 px-3 text-center">Qty Received</th>
                    <th className="py-3 px-3 text-right">Cost Price (₦)</th>
                    <th className="py-3 px-3 text-right">Line Total (₦)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium text-slate-800">
                  {order.items.map((item) => (
                    <tr key={item.id} className="hover:bg-slate-50">
                      <td className="py-3 px-3">
                        <div className="font-bold text-slate-900">{item.productName}</div>
                        <div className="text-[10px] text-slate-400 font-mono">SKU: {item.sku}</div>
                      </td>
                      <td className="py-3 px-3 text-slate-700 font-semibold">{item.unit}</td>
                      <td className="py-3 px-3 text-center font-bold">{item.quantityOrdered}</td>
                      <td className="py-3 px-3 text-center font-bold text-emerald-700">
                        {item.quantityReceived}
                      </td>
                      <td className="py-3 px-3 text-right font-mono">₦{item.costPrice.toLocaleString()}</td>
                      <td className="py-3 px-3 text-right font-extrabold text-slate-900">
                        ₦{item.lineTotal.toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Notes Card */}
          {order.notes && (
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 text-xs text-slate-700 space-y-1">
              <span className="font-bold text-slate-900">Order Notes & Logistics Remarks:</span>
              <p className="text-slate-600 italic">{order.notes}</p>
            </div>
          )}
        </div>

        {/* Right Column (Financial Summary & Timeline) */}
        <div className="lg:col-span-4 space-y-6">
          {/* Order Financial Totals */}
          <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-sm space-y-3">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 border-b border-slate-100 pb-2">
              Financial Summary
            </h3>
            <div className="space-y-2 text-xs">
              <div className="flex justify-between text-slate-600">
                <span>Items Subtotal:</span>
                <span className="font-semibold text-slate-900">₦{order.subtotal.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Freight Charge:</span>
                <span className="font-semibold text-slate-900">₦{order.freightCharge.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-sm font-black text-slate-900 pt-2 border-t border-slate-100">
                <span>Total Order Cost:</span>
                <span className="text-emerald-700">₦{order.totalAmount.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-xs text-slate-600">
                <span>Amount Paid:</span>
                <span className="font-bold text-slate-900">₦{order.amountPaid.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-xs text-rose-600 font-bold pt-1 border-t border-slate-100">
                <span>Outstanding Payable:</span>
                <span>₦{order.outstandingBalance.toLocaleString()}</span>
              </div>
            </div>
          </div>

          {/* Timeline */}
          <PurchaseTimeline events={timeline} />
        </div>
      </div>

      {/* GRN Modal Preview */}
      {showGRNModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 overflow-y-auto p-4 flex items-center justify-center">
          <div className="w-full max-w-3xl">
            <GoodsReceivedNote order={order} onClose={() => setShowGRNModal(false)} />
          </div>
        </div>
      )}

      {/* Invoice Modal Preview */}
      {showInvoiceModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 overflow-y-auto p-4 flex items-center justify-center">
          <div className="w-full max-w-3xl">
            <InvoicePreview order={order} onClose={() => setShowInvoiceModal(false)} />
          </div>
        </div>
      )}
    </div>
  );
}
