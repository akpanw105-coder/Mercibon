'use client';

import React, { useState } from 'react';
import { SyncQueueItem } from '@/lib/mock-offline-data';
import {
  RefreshCw,
  XCircle,
  Clock,
  CheckCircle2,
  AlertCircle,
  Eye,
  Trash2,
  ChevronDown,
  ChevronUp,
  RotateCw,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

interface SyncQueueTableProps {
  items: SyncQueueItem[];
  onRetryItem?: (id: string) => void;
  onCancelItem?: (id: string) => void;
  onBulkSync?: () => void;
}

export function SyncQueueTable({
  items,
  onRetryItem,
  onCancelItem,
  onBulkSync,
}: SyncQueueTableProps) {
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const getStatusBadge = (status: SyncQueueItem['status']) => {
    switch (status) {
      case 'Pending':
        return <Badge variant="warning">Pending Upload</Badge>;
      case 'Syncing':
        return (
          <Badge variant="info" className="animate-pulse">
            <RefreshCw className="w-3 h-3 mr-1 animate-spin" /> Syncing...
          </Badge>
        );
      case 'Failed':
        return <Badge variant="danger">Sync Failed</Badge>;
      case 'Completed':
        return <Badge variant="success">Completed</Badge>;
    }
  };

  const getModuleBadgeColor = (moduleName: SyncQueueItem['module']) => {
    switch (moduleName) {
      case 'POS Sales':
        return 'bg-emerald-100 text-emerald-800 border-emerald-200';
      case 'Inventory Adjustments':
      case 'Product Creation':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'Customer Payments':
        return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'Expense Entries':
        return 'bg-amber-100 text-amber-800 border-amber-200';
      case 'Supplier Payments':
      case 'Goods Received':
      case 'Purchase Orders':
        return 'bg-indigo-100 text-indigo-800 border-indigo-200';
      default:
        return 'bg-slate-100 text-slate-800 border-slate-200';
    }
  };

  return (
    <div className="space-y-4">
      {/* Table Action Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white dark:bg-slate-900 p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
        <div className="flex items-center gap-2">
          <Clock className="w-4 h-4 text-amber-500" />
          <span className="text-xs font-bold text-slate-900 dark:text-white">
            Outbound Queue Ledger ({items.length} Pending Records)
          </span>
        </div>

        {onBulkSync && items.length > 0 && (
          <Button
            size="sm"
            onClick={onBulkSync}
            className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs h-8"
          >
            <RefreshCw className="w-3.5 h-3.5 mr-1.5" />
            <span>Process Entire Queue ({items.length})</span>
          </Button>
        )}
      </div>

      {/* Desktop Table View */}
      <div className="hidden md:block bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-600 dark:text-slate-300">
            <thead className="bg-slate-50 dark:bg-slate-800/70 border-b border-slate-200 dark:border-slate-800 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
              <tr>
                <th className="px-4 py-3">Queue ID</th>
                <th className="px-4 py-3">Module & Action</th>
                <th className="px-4 py-3">Operation Description</th>
                <th className="px-4 py-3">Device & Time</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-medium">
              {items.map((item) => {
                const isExpanded = expandedId === item.id;
                return (
                  <React.Fragment key={item.id}>
                    <tr
                      className={`hover:bg-slate-50/80 dark:hover:bg-slate-800/50 transition-colors ${
                        item.status === 'Failed' ? 'bg-rose-50/30 dark:bg-rose-950/10' : ''
                      }`}
                    >
                      <td className="px-4 py-3 font-mono font-bold text-slate-900 dark:text-white">
                        {item.id}
                      </td>

                      <td className="px-4 py-3">
                        <div className="flex flex-col items-start gap-1">
                          <span
                            className={`px-2 py-0.5 rounded-md text-[10px] font-extrabold border ${getModuleBadgeColor(
                              item.module
                            )}`}
                          >
                            {item.module}
                          </span>
                          <span className="text-[10px] font-mono text-slate-400 font-bold uppercase">
                            {item.action}
                          </span>
                        </div>
                      </td>

                      <td className="px-4 py-3 max-w-xs">
                        <p className="font-semibold text-slate-800 dark:text-slate-200 truncate">
                          {item.description}
                        </p>
                        {item.amount && (
                          <span className="text-xs font-bold text-emerald-600">
                            ₦{item.amount.toLocaleString()}
                          </span>
                        )}
                        {item.errorMessage && (
                          <p className="text-[11px] text-rose-600 mt-0.5 font-medium truncate">
                            ⚠️ {item.errorMessage}
                          </p>
                        )}
                      </td>

                      <td className="px-4 py-3">
                        <span className="text-slate-800 dark:text-slate-200 block font-semibold">
                          {item.device}
                        </span>
                        <span className="text-[10px] text-slate-400 font-mono">{item.date}</span>
                      </td>

                      <td className="px-4 py-3">{getStatusBadge(item.status)}</td>

                      <td className="px-4 py-3 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => setExpandedId(isExpanded ? null : item.id)}
                            className="p-1.5 text-slate-500 hover:text-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
                            title="Inspect Payload JSON"
                          >
                            <Eye className="w-4 h-4" />
                          </button>

                          {onRetryItem && (
                            <button
                              onClick={() => onRetryItem(item.id)}
                              className="p-1.5 text-blue-600 hover:text-blue-800 hover:bg-blue-50 dark:hover:bg-blue-950/40 rounded-lg transition-colors"
                              title="Retry Upload"
                            >
                              <RotateCw className="w-4 h-4" />
                            </button>
                          )}

                          {onCancelItem && (
                            <button
                              onClick={() => onCancelItem(item.id)}
                              className="p-1.5 text-rose-600 hover:text-rose-800 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-lg transition-colors"
                              title="Cancel Queue Item"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>

                    {/* Expandable JSON Payload Viewer Row */}
                    {isExpanded && (
                      <tr className="bg-slate-900 text-slate-200 font-mono text-[11px]">
                        <td colSpan={6} className="px-6 py-4">
                          <div className="space-y-2">
                            <div className="flex items-center justify-between text-slate-400 text-xs font-sans">
                              <span>
                                Payload Inspection for <strong>{item.id}</strong> (Retry Count:{' '}
                                {item.retryCount})
                              </span>
                              <button
                                onClick={() => setExpandedId(null)}
                                className="text-slate-400 hover:text-white"
                              >
                                Close
                              </button>
                            </div>
                            <pre className="p-3 bg-slate-950 rounded-xl border border-slate-800 overflow-x-auto text-emerald-400">
                              {JSON.stringify(item.payload, null, 2)}
                            </pre>
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Mobile Responsive Cards View */}
      <div className="md:hidden space-y-3">
        {items.map((item) => (
          <div
            key={item.id}
            className={`p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3 ${
              item.status === 'Failed' ? 'border-l-4 border-l-rose-500' : ''
            }`}
          >
            <div className="flex items-center justify-between">
              <span
                className={`px-2 py-0.5 rounded-md text-[10px] font-extrabold border ${getModuleBadgeColor(
                  item.module
                )}`}
              >
                {item.module}
              </span>
              {getStatusBadge(item.status)}
            </div>

            <div>
              <h5 className="text-sm font-bold text-slate-900 dark:text-white">
                {item.description}
              </h5>
              <p className="text-xs text-slate-500 mt-0.5">
                Device: {item.device} • {item.date}
              </p>
              {item.amount && (
                <p className="text-sm font-extrabold text-emerald-600 mt-1">
                  ₦{item.amount.toLocaleString()}
                </p>
              )}
            </div>

            {item.errorMessage && (
              <div className="p-2.5 rounded-lg bg-rose-50 text-rose-800 text-xs font-medium border border-rose-200">
                ⚠️ {item.errorMessage}
              </div>
            )}

            <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
              <button
                onClick={() => setExpandedId(expandedId === item.id ? null : item.id)}
                className="text-xs text-blue-600 font-bold flex items-center gap-1"
              >
                <Eye className="w-3.5 h-3.5" />
                <span>{expandedId === item.id ? 'Hide JSON' : 'Inspect Payload'}</span>
              </button>

              <div className="flex items-center gap-2">
                {onRetryItem && (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => onRetryItem(item.id)}
                    className="text-xs h-8 px-2.5 text-blue-600 border-blue-200"
                  >
                    <RotateCw className="w-3.5 h-3.5 mr-1" /> Retry
                  </Button>
                )}

                {onCancelItem && (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => onCancelItem(item.id)}
                    className="text-xs h-8 px-2.5 text-rose-600 border-rose-200"
                  >
                    <Trash2 className="w-3.5 h-3.5 mr-1" /> Cancel
                  </Button>
                )}
              </div>
            </div>

            {expandedId === item.id && (
              <pre className="p-3 bg-slate-950 text-emerald-400 rounded-xl font-mono text-[10px] overflow-x-auto">
                {JSON.stringify(item.payload, null, 2)}
              </pre>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
