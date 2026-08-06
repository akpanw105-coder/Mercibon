'use client';

import React, { useEffect, useState } from 'react';
import { DashboardShell } from '@/components/layout/DashboardShell';
import { PageContainer } from '@/components/layout/PageContainer';
import { InventoryHeader } from '@/components/inventory/inventory-header';
import { StockMovementTable } from '@/components/inventory/stock-movement-table';
import { getInventoryMovementHistory } from '@/lib/inventory-actions';
import type { InventoryMovementView } from '@/lib/inventory-view';
import {
  History,
  Plus,
  Filter,
  Download,
  RefreshCw,
  Loader2,
  ShieldAlert,
  Info,
  X,
} from 'lucide-react';

const MOVEMENT_FILTERS: { value: string; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'PURCHASE_INTAKE', label: 'Purchase Intake' },
  { value: 'SALE', label: 'Sale' },
  { value: 'ADJUSTMENT', label: 'Adjustment' },
  { value: 'DAMAGE_WRITEOFF', label: 'Damage Write-off' },
  { value: 'RETURN', label: 'Return' },
];

function escapeCsvCell(value: string): string {
  return `"${String(value).replace(/"/g, '""')}"`;
}

export default function StockMovementsPage() {
  const [movements, setMovements] = useState<InventoryMovementView[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [filterType, setFilterType] = useState<string>('all');
  const [notice, setNotice] = useState('');

  const loadMovements = () => {
    setLoading(true);
    setLoadError('');
    getInventoryMovementHistory({ page: 1, pageSize: 100 })
      .then((result) => {
        if (result.error) {
          setLoadError(result.error.message);
          setMovements([]);
        } else {
          setMovements(result.data.items);
        }
      })
      .catch(() => {
        setLoadError('Failed to load the stock movement audit trail.');
        setMovements([]);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadMovements();
  }, []);

  const filteredMovements =
    filterType === 'all'
      ? movements
      : movements.filter((m) => m.type === filterType);

  const handleExportCsv = () => {
    if (filteredMovements.length === 0) return;
    const headers = ['Date & Time', 'Product', 'SKU', 'Type', 'Quantity', 'Unit', 'Reason', 'Reference'];
    const rows = filteredMovements.map((m) => [
      m.dateLabel,
      m.productName,
      m.sku,
      m.typeLabel,
      String(m.quantityDelta),
      m.baseUnit,
      m.reason ?? '',
      m.referenceId ?? '',
    ]);
    const csv = [headers, ...rows]
      .map((row) => row.map(escapeCsvCell).join(','))
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `stock-movements-${new Date().toISOString().slice(0, 10)}.csv`;
    anchor.click();
    URL.revokeObjectURL(url);
  };

  return (
    <DashboardShell pageTitle="Stock Movements Audit Trail">
      <PageContainer
        title="Stock Movements & Audit History"
        description="Immutable audit trail of stock intakes, sales, damages, adjustments, and returns"
      >
        <div className="space-y-6">
          <InventoryHeader
            title="Stock Movement Log"
            description="Track real-time stock entries, sales drawdowns, and inventory reconciliation records."
            actionButtons={
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleExportCsv}
                  disabled={filteredMovements.length === 0}
                  className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-bold transition-colors flex items-center gap-1.5 disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Export Audit Log</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setNotice(
                      'Recording a stock adjustment requires a write-enabled server action, which is not wired up yet. Use the Purchases module to receive stock and the Product editor to update catalog details.',
                    )
                  }
                  className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-colors flex items-center gap-1.5"
                >
                  <Plus className="w-4 h-4" />
                  <span>Record Adjustment</span>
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

          {/* Filter Bar */}
          <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-sm flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-slate-400" />
              <span className="text-xs font-bold text-slate-700">Filter by Movement Type:</span>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 text-xs font-semibold">
              {MOVEMENT_FILTERS.map((type) => (
                <button
                  key={type.value}
                  type="button"
                  onClick={() => setFilterType(type.value)}
                  className={`px-3 py-1 rounded-xl transition-all ${
                    filterType === type.value
                      ? 'bg-emerald-600 text-white shadow-xs'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {type.label}
                </button>
              ))}
            </div>
          </div>

          {/* Audit Log Table */}
          {loading ? (
            <div className="bg-white rounded-2xl p-12 text-center border border-slate-200/80 space-y-3">
              <Loader2 className="w-6 h-6 text-emerald-600 animate-spin mx-auto" />
              <h3 className="text-sm font-black text-slate-800">Loading Movement Audit Trail...</h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                Fetching the latest stock intake, sales, adjustment and damage records.
              </p>
            </div>
          ) : loadError ? (
            <div className="bg-white rounded-2xl p-12 text-center border border-slate-200/80 space-y-3">
              <ShieldAlert className="w-12 h-12 text-rose-300 mx-auto" />
              <h3 className="text-sm font-black text-slate-800">Could Not Load Stock Movements</h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">{loadError}</p>
              <button
                onClick={loadMovements}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-bold transition-colors inline-flex items-center gap-1.5"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Retry
              </button>
            </div>
          ) : filteredMovements.length === 0 ? (
            <div className="bg-white rounded-2xl p-12 text-center border border-slate-200/80 space-y-3">
              <History className="w-12 h-12 text-slate-300 mx-auto" />
              <h3 className="text-sm font-black text-slate-800">No Stock Movements Found</h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                {filterType === 'all'
                  ? 'No inventory activity has been recorded yet.'
                  : 'No movements match the selected filter type. Try a different movement type.'}
              </p>
              {filterType !== 'all' && (
                <button
                  onClick={() => setFilterType('all')}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-bold transition-colors"
                >
                  Show All Movements
                </button>
              )}
            </div>
          ) : (
            <StockMovementTable movements={filteredMovements} />
          )}
        </div>
      </PageContainer>
    </DashboardShell>
  );
}
