'use client';

import React, { useEffect, useState } from 'react';
import { getPurchaseDetail, getPurchasesList, getPurchaseSummaryStats } from '@/lib/purchases-actions';
import type { PurchaseListItemView, PurchaseSummaryStatsView, PurchaseView } from '@/lib/purchases-view';
import { getSuppliersList } from '@/lib/suppliers-actions';
import type { SupplierListItem } from '@/lib/suppliers-view';
import { PurchaseHeader } from '@/components/purchases/purchase-header';
import { PurchaseFilter } from '@/components/purchases/purchase-filter';
import { PurchaseTable } from '@/components/purchases/purchase-table';
import { GoodsReceivedNote } from '@/components/purchases/goods-received-note';
import { PackageCheck, FileText, Calendar, AlertCircle, RefreshCw } from 'lucide-react';

export default function PurchaseHistoryPage() {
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
    if (!statsResult.error) {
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

  const totalIntakeValue = orders.reduce((acc, order) => acc + order.totalAmount, 0);
  const totalGRNsIssued = orders.filter(
    (o) => o.deliveryStatus === 'Fully Received' || o.deliveryStatus === 'Partially Received',
  ).length;

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
      <PurchaseHeader
        title="Purchase History & Goods Received Ledger"
        description="Historical log of all supplier purchase orders, goods intake notes, and audit records."
        backHref="/purchases"
        currentTab="history"
      />

      {/* History Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 sm:p-5 rounded-2xl bg-white border border-slate-200/80 shadow-sm space-y-2">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500 uppercase tracking-wider">
            <span>Cumulative Procurement Value</span>
            <div className="p-2 rounded-xl bg-emerald-50 text-emerald-600">
              <PackageCheck size={18} />
            </div>
          </div>
          <div className="text-2xl font-extrabold text-emerald-700">₦{totalIntakeValue.toLocaleString()}</div>
          <p className="text-xs text-slate-500">Across {orders.length} total purchase orders</p>
        </div>

        <div className="p-4 sm:p-5 rounded-2xl bg-white border border-slate-200/80 shadow-sm space-y-2">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500 uppercase tracking-wider">
            <span>Issued Goods Received Notes</span>
            <div className="p-2 rounded-xl bg-blue-50 text-blue-600">
              <FileText size={18} />
            </div>
          </div>
          <div className="text-2xl font-extrabold text-slate-900">{totalGRNsIssued} GRNs</div>
          <p className="text-xs text-slate-500">Intake verified by store officers</p>
        </div>

        <div className="p-4 sm:p-5 rounded-2xl bg-white border border-slate-200/80 shadow-sm space-y-2">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500 uppercase tracking-wider">
            <span>Average Delivery Turnaround</span>
            <div className="p-2 rounded-xl bg-amber-50 text-amber-600">
              <Calendar size={18} />
            </div>
          </div>
          <div className="text-2xl font-extrabold text-slate-900">{(stats?.avgLeadTimeDays ?? 0).toFixed(1)} Days</div>
          <p className="text-xs text-slate-500">Average supplier lead time</p>
        </div>
      </div>

      {/* Filters & Table */}
      <div className="space-y-4">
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

        {isLoading ? (
          <div className="bg-white rounded-2xl p-12 text-center border border-slate-200/80 space-y-3">
            <div className="w-12 h-12 bg-slate-100 rounded-2xl animate-pulse mx-auto" />
            <h3 className="text-sm font-black text-slate-800">Loading Purchase History...</h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              Fetching the procurement audit ledger.
            </p>
          </div>
        ) : loadError ? (
          <div className="bg-white rounded-2xl p-12 text-center border border-slate-200/80 space-y-3">
            <AlertCircle className="w-12 h-12 text-rose-300 mx-auto" />
            <h3 className="text-sm font-black text-slate-800">Could Not Load Purchase History</h3>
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

      {/* GRN Modal Preview */}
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
