'use client';

import React from 'react';
import Link from 'next/link';
import type { PurchaseListItemView } from '@/lib/purchases-view';
import { DeliveryStatusBadge } from './delivery-status-badge';
import { Eye, PackageCheck, FileText, Calendar, Building2, ChevronRight } from 'lucide-react';

interface PurchaseTableProps {
  orders: PurchaseListItemView[];
  onQuickGRN?: (order: PurchaseListItemView) => void;
}

export function PurchaseTable({ orders, onQuickGRN }: PurchaseTableProps) {
  if (orders.length === 0) {
    return (
      <div className="p-12 text-center rounded-2xl bg-white border border-slate-200/80 my-4">
        <div className="w-12 h-12 mx-auto mb-3 rounded-full bg-slate-100 flex items-center justify-center text-slate-400">
          <FileText size={24} />
        </div>
        <h3 className="text-base font-bold text-slate-900">No purchase orders found</h3>
        <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1">
          No purchase orders match your current search and filter criteria. Try clearing filters or create a new PO.
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-2xl bg-white border border-slate-200/80 shadow-sm overflow-hidden">
      {/* Desktop & Tablet Table */}
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-[11px] uppercase font-bold text-slate-500 tracking-wider">
              <th className="py-3.5 px-4">PO Number</th>
              <th className="py-3.5 px-4">Supplier</th>
              <th className="py-3.5 px-4">Order Items</th>
              <th className="py-3.5 px-4">Total Amount (₦)</th>
              <th className="py-3.5 px-4">Status</th>
              <th className="py-3.5 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-xs text-slate-700">
            {orders.map((order) => {
              const totalItemsCount = order.orderedUnits;
              const itemsSummaryStr = `${order.itemCount} item line${
                order.itemCount > 1 ? 's' : ''
              }`;

              return (
                <tr key={order.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="py-4 px-4 font-mono font-bold text-slate-900 whitespace-nowrap">
                    <Link href={`/purchases/${order.id}`} className="hover:text-emerald-700 hover:underline">
                      {order.poNumber}
                    </Link>
                    <div className="text-[10px] text-slate-400 font-sans font-normal mt-0.5 flex items-center gap-1">
                      <Calendar size={11} /> {order.orderDate}
                    </div>
                  </td>
                  <td className="py-4 px-4 font-medium text-slate-900 max-w-[200px]">
                    <div className="truncate font-semibold">{order.supplierName}</div>
                  </td>
                  <td className="py-4 px-4 max-w-[220px]">
                    <div className="truncate font-medium text-slate-800">
                      {itemsSummaryStr}
                    </div>
                    <div className="text-[10px] text-slate-400 mt-0.5">
                      {totalItemsCount} units ordered ({Math.round(order.receivedPercent)}% received)
                    </div>
                  </td>
                  <td className="py-4 px-4 whitespace-nowrap">
                    <div className="font-extrabold text-slate-900">₦{order.totalAmount.toLocaleString()}</div>
                    {order.outstandingBalance > 0 ? (
                      <span className="text-[10px] font-semibold text-rose-600">
                        Due: ₦{order.outstandingBalance.toLocaleString()}
                      </span>
                    ) : (
                      <span className="text-[10px] font-semibold text-emerald-600">Paid in Full</span>
                    )}
                  </td>
                  <td className="py-4 px-4 whitespace-nowrap">
                    <DeliveryStatusBadge status={order.deliveryStatus} size="sm" />
                  </td>
                  <td className="py-4 px-4 text-right whitespace-nowrap">
                    <div className="flex items-center justify-end gap-1.5">
                      <Link
                        href={`/purchases/${order.id}`}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-xs font-semibold bg-slate-100 text-slate-700 hover:bg-slate-200 transition-colors"
                        title="View PO Details"
                      >
                        <Eye size={13} /> Details
                      </Link>

                      {order.deliveryStatus !== 'Fully Received' && order.deliveryStatus !== 'Cancelled' && (
                        <Link
                          href={`/purchases/${order.id}/receive`}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-xs font-semibold bg-emerald-600 text-white hover:bg-emerald-700 shadow-sm transition-colors"
                          title="Receive Goods"
                        >
                          <PackageCheck size={13} /> Receive
                        </Link>
                      )}

                      {onQuickGRN && (order.deliveryStatus === 'Fully Received' || order.deliveryStatus === 'Partially Received') && (
                        <button
                          onClick={() => onQuickGRN(order)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-xs font-semibold bg-blue-50 text-blue-700 hover:bg-blue-100 border border-blue-200 transition-colors"
                          title="View GRN Note"
                        >
                          <FileText size={13} /> GRN
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Mobile Card Layout */}
      <div className="block md:hidden divide-y divide-slate-100">
        {orders.map((order) => {
          const itemsSummaryStr = `${order.itemCount} item line${order.itemCount > 1 ? 's' : ''} • ${order.orderedUnits} units`;

          return (
            <div key={order.id} className="p-4 space-y-3 hover:bg-slate-50/60 transition-colors">
              <div className="flex items-center justify-between">
                <div>
                  <span className="font-mono font-extrabold text-sm text-slate-900">{order.poNumber}</span>
                  <div className="text-[11px] text-slate-400">{order.orderDate}</div>
                </div>
                <DeliveryStatusBadge status={order.deliveryStatus} size="sm" />
              </div>

              <div className="text-xs space-y-1">
                <div className="font-bold text-slate-900 flex items-center gap-1.5">
                  <Building2 size={13} className="text-slate-400" />
                  {order.supplierName}
                </div>
                <p className="text-slate-600 line-clamp-1 text-xs">{itemsSummaryStr}</p>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                <div>
                  <div className="text-xs font-extrabold text-slate-900">₦{order.totalAmount.toLocaleString()}</div>
                  {order.outstandingBalance > 0 ? (
                    <div className="text-[10px] font-semibold text-rose-600">
                      Balance: ₦{order.outstandingBalance.toLocaleString()}
                    </div>
                  ) : (
                    <div className="text-[10px] font-semibold text-emerald-600">Paid</div>
                  )}
                </div>

                <div className="flex items-center gap-1.5">
                  <Link
                    href={`/purchases/${order.id}`}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-900 text-white shadow-sm"
                  >
                    View <ChevronRight size={14} />
                  </Link>
                  {order.deliveryStatus !== 'Fully Received' && (
                    <Link
                      href={`/purchases/${order.id}/receive`}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-600 text-white shadow-sm"
                    >
                      Receive
                    </Link>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
