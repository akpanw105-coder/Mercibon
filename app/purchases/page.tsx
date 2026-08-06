'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { getPurchaseDetail, getPurchasesList, getPurchaseSummaryStats } from '@/lib/purchases-actions';
import type { PurchaseListItemView, PurchaseSummaryStatsView, PurchaseView } from '@/lib/purchases-view';
import { getSuppliersList } from '@/lib/suppliers-actions';
import type { SupplierListItem } from '@/lib/suppliers-view';
import { PurchaseHeader } from '@/components/purchases/purchase-header';
import { PurchaseSummaryCard } from '@/components/purchases/purchase-summary-card';
import { PurchaseFilter } from '@/components/purchases/purchase-filter';
import { PurchaseTable } from '@/components/purchases/purchase-table';
import { GoodsReceivedNote } from '@/components/purchases/goods-received-note';
import {
  ShoppingBag,
  Clock,
  PackageCheck,
  CreditCard,
  Truck,
  Plus,
  Building2,
  AlertCircle,
  RefreshCw,
} from 'lucide-react';

export default function PurchasesDashboardPage() {
  const [orders, setOrders] = useState<PurchaseListItemView[]>([]);
  const [stats, setStats] = useState<PurchaseSummaryStatsView | null>(null);
  const [suppliers, setSuppliers] = useState<SupplierListItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('ALL');
  const [selectedSupplier, setSelectedSupplier] = useState('ALL');
  const [activeGRNOrder, setActiveGRNOrder] = useState<PurchaseView | null>(null);

  const loadData = async () => {
    setIsLoading(true);
    setLoadError('');

    const [listResult, statsResult, suppliersResult] = await Promise.all([
      getPurchasesList({ page: 1, pageSize: 100 }),
      getPurchaseSummaryStats(),
      getSuppliersList({ page: 1, pageSize: 100 }),
    ]);

    if (listResult.error) {
      setLoadError(listResult.error.message);
      setIsLoading(false);
      return;
    }
    setOrders(listResult.data.items);
    if (statsResult.error) {
      setLoadError(statsResult.error.message);
    } else {
      setStats(statsResult.data);
    }
    if (!suppliersResult.error) {
      setSuppliers(suppliersResult.data.items);
    }
    setIsLoading(false);
  };

  useEffect(() => {
    let mounted = true;
    (async () => {
      const [listResult, statsResult, suppliersResult] = await Promise.all([
        getPurchasesList({ page: 1, pageSize: 100 }),
        getPurchaseSummaryStats(),
        getSuppliersList({ page: 1, pageSize: 100 }),
      ]);
      if (!mounted) {
        return;
      }
      if (listResult.error) {
        setLoadError(listResult.error.message);
        setIsLoading(false);
        return;
      }
      setOrders(listResult.data.items);
      if (!statsResult.error) {
        setStats(statsResult.data);
      }
      if (!suppliersResult.error) {
        setSuppliers(suppliersResult.data.items);
      }
      setIsLoading(false);
    })();
    return () => {
      mounted = false;
    };
  }, []);

  // Filter purchase orders
  const filteredOrders = orders.filter((order) => {
    const matchesSearch =
      order.poNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.supplierName.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus = selectedStatus === 'ALL' || order.deliveryStatus === selectedStatus;
    const matchesSupplier = selectedSupplier === 'ALL' || order.supplierId === selectedSupplier;

    return matchesSearch && matchesStatus && matchesSupplier;
  });

  const handleQuickGRN = async (order: PurchaseListItemView) => {
    const result = await getPurchaseDetail(order.id);
    if (!result.error && result.data) {
      setActiveGRNOrder(result.data);
    }
  };

  const nextReceiveOrder = orders.find(
    (order) =>
      order.deliveryStatus !== 'Fully Received' && order.deliveryStatus !== 'Cancelled',
  );

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
      <PurchaseHeader
        title="Purchases & Stock Receiving"
        description="Manage supplier purchase orders, goods receiving notes (GRN), and procurement ledgers for Mercibon Ventures."
        currentTab="dashboard"
      />

      {/* Summary KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <PurchaseSummaryCard
          title="Total Purchase Orders"
          value={stats?.totalPurchaseOrders ?? 0}
          subtitle="Active procurement cycle"
          icon={ShoppingBag}
          variant="slate"
          trend={{ value: '+12%', isPositive: true }}
        />
        <PurchaseSummaryCard
          title="Pending Deliveries"
          value={stats?.pendingDeliveries ?? 0}
          subtitle="Awaiting supplier trailers"
          icon={Clock}
          variant="amber"
        />
        <PurchaseSummaryCard
          title="Goods Received Today"
          value={`₦${((stats?.goodsReceivedTodayValue ?? 0) / 1000000).toFixed(2)}M`}
          subtitle={`${stats?.goodsReceivedTodayCount ?? 0} stock intake completed`}
          icon={PackageCheck}
          variant="emerald"
        />
        <PurchaseSummaryCard
          title="Outstanding Payables"
          value={`₦${((stats?.outstandingSupplierPayments ?? 0) / 1000000).toFixed(2)}M`}
          subtitle="Supplier credit balances"
          icon={CreditCard}
          variant="rose"
        />
      </div>

      {/* Main Section: Recent Purchase Orders */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-black text-slate-900">Purchase Orders Ledger</h2>
            <p className="text-xs text-slate-500">
              Showing {filteredOrders.length} of {orders.length} total purchase orders
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/purchases/new"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-emerald-600 text-white shadow-sm hover:bg-emerald-700 transition-colors"
            >
              <Plus size={15} /> Create New PO
            </Link>
          </div>
        </div>

        {/* Filters */}
        <PurchaseFilter
          searchTerm={searchTerm}
          onSearchChange={setSearchTerm}
          selectedStatus={selectedStatus}
          onStatusChange={setSelectedStatus}
          selectedSupplier={selectedSupplier}
          onSupplierChange={setSelectedSupplier}
          suppliersList={suppliers}
          onReset={() => {
            setSearchTerm('');
            setSelectedStatus('ALL');
            setSelectedSupplier('ALL');
          }}
        />

        {/* Content: loading / error / table */}
        {isLoading ? (
          <div className="bg-white rounded-2xl p-12 text-center border border-slate-200/80 space-y-3">
            <div className="w-12 h-12 bg-slate-100 rounded-2xl animate-pulse mx-auto" />
            <h3 className="text-sm font-black text-slate-800">Loading Purchase Orders...</h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              Fetching the procurement ledger and delivery summaries.
            </p>
          </div>
        ) : loadError ? (
          <div className="bg-white rounded-2xl p-12 text-center border border-slate-200/80 space-y-3">
            <AlertCircle className="w-12 h-12 text-rose-300 mx-auto" />
            <h3 className="text-sm font-black text-slate-800">Could Not Load Purchase Orders</h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">{loadError}</p>
            <button
              onClick={loadData}
              className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-bold transition-colors inline-flex items-center gap-1.5"
            >
              <RefreshCw className="w-3.5 h-3.5" /> Retry
            </button>
          </div>
        ) : (
          <PurchaseTable orders={filteredOrders} onQuickGRN={handleQuickGRN} />
        )}
      </div>

      {/* Supplier Insights & Performance Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 pt-4 border-t border-slate-200">
        <div className="lg:col-span-2 p-5 rounded-2xl bg-white border border-slate-200/80 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2">
              <Building2 size={18} className="text-emerald-600" />
              <h3 className="font-extrabold text-sm text-slate-900">Supplier Performance Insights</h3>
            </div>
            <span className="text-xs text-slate-500 font-medium">
              On-Time Delivery Rate: <strong>{(stats?.onTimeDeliveryRate ?? 0).toFixed(1)}%</strong>
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            {suppliers.slice(0, 4).map((sup) => (
              <div key={sup.id} className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-900 truncate max-w-[180px]">{sup.companyName}</span>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                    {sup.status}
                  </span>
                </div>
                <div className="text-[11px] text-slate-600 space-y-1">
                  <div className="flex justify-between">
                    <span>Last Delivery:</span>
                    <strong className="text-slate-800">{sup.lastDeliveryDate}</strong>
                  </div>
                  <div className="flex justify-between">
                    <span>Purchased Total:</span>
                    <strong className="text-emerald-700">₦{(sup.totalPurchasedValue / 1000000).toFixed(1)}M</strong>
                  </div>
                  <div className="flex justify-between">
                    <span>Outstanding Due:</span>
                    <strong className="text-rose-600">₦{sup.outstandingPayable.toLocaleString()}</strong>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Stock Receiving Widget */}
        <div className="p-5 rounded-2xl bg-slate-900 text-white shadow-sm space-y-4 flex flex-col justify-between">
          <div className="space-y-3">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 text-xs font-bold">
              <Truck size={14} /> Depot Stock Receiving
            </div>
            <h3 className="text-base font-extrabold text-white">Receive Goods Intake</h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              Verify offloaded trailers, count trade units, check batch details, and auto-issue official Goods Received Notes (GRN).
            </p>
          </div>

          <div className="pt-4 border-t border-slate-800 space-y-2">
            <Link
              href={nextReceiveOrder ? `/purchases/${nextReceiveOrder.id}/receive` : '/purchases/history'}
              className="w-full py-2.5 px-4 rounded-xl font-bold text-xs bg-emerald-500 hover:bg-emerald-400 text-slate-950 transition-colors text-center block"
            >
              {nextReceiveOrder
                ? `Log Intake for ${nextReceiveOrder.poNumber} (${nextReceiveOrder.supplierName})`
                : 'No Pending Deliveries — View History'}
            </Link>
            <Link
              href="/purchases/history"
              className="w-full py-2.5 px-4 rounded-xl font-semibold text-xs bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors text-center block"
            >
              View Full Intake History
            </Link>
          </div>
        </div>
      </div>

      {/* Goods Received Note Modal Preview */}
      {activeGRNOrder && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 overflow-y-auto p-4 flex items-center justify-center">
          <div className="w-full max-w-3xl">
            <GoodsReceivedNote order={activeGRNOrder} onClose={() => setActiveGRNOrder(null)} />
          </div>
        </div>
      )}
    </div>
  );
}
