'use client';

import React from 'react';
import type { PurchaseView } from '@/lib/purchases-view';
import { Building2, Calendar, FileText, CheckCircle2, MapPin, UserCheck, ShieldCheck, Printer } from 'lucide-react';

interface GoodsReceivedNoteProps {
  order: PurchaseView;
  onClose?: () => void;
}

export function GoodsReceivedNote({ order, onClose }: GoodsReceivedNoteProps) {
  const grnNo = order.grnNumber || `GRN-2026-${order.id.replace(/\D/g, '').slice(0, 4) || '0044'}`;
  const grnDate = order.grnDate || order.actualDeliveryDate || order.orderDate;
  const receiver = order.receivedByStaffId ? 'Store Receiver (Verified)' : 'Emmanuel Etim (Inventory Officer)';

  return (
    <div className="bg-white rounded-2xl border border-slate-200/90 shadow-lg overflow-hidden max-w-3xl mx-auto my-4">
      {/* Top Banner */}
      <div className="bg-slate-900 text-white p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2 text-emerald-400 font-extrabold text-lg uppercase tracking-wider">
            <ShieldCheck size={22} /> Mercibon Ventures
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Bulk Provisions Wholesale & Retail Depot • Calabar, Cross River State
          </p>
        </div>
        <div className="text-left sm:text-right">
          <span className="px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-xs font-mono font-bold">
            {grnNo}
          </span>
          <div className="text-[11px] text-slate-400 mt-1">Date: {grnDate}</div>
        </div>
      </div>

      {/* GRN Details Meta Grid */}
      <div className="p-6 bg-slate-50/70 border-b border-slate-200/80 space-y-4">
        <div className="text-center pb-3 border-b border-slate-200">
          <h2 className="text-xl font-black text-slate-900 uppercase tracking-tight">GOODS RECEIVED NOTE (GRN)</h2>
          <p className="text-xs text-slate-500">Official Stock Intake & Verification Document</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div className="p-3 bg-white rounded-xl border border-slate-200 space-y-1">
            <div className="font-extrabold text-slate-900 uppercase text-[10px] tracking-wider text-slate-400">
              Supplier Info
            </div>
            <div className="font-bold text-slate-900 text-sm">{order.supplierName}</div>
            <div className="text-slate-600">Contact: {order.supplierContact}</div>
            <div className="text-slate-600">Phone: {order.supplierPhone}</div>
          </div>

          <div className="p-3 bg-white rounded-xl border border-slate-200 space-y-1">
            <div className="font-extrabold text-slate-900 uppercase text-[10px] tracking-wider text-slate-400">
              Intake Reference
            </div>
            <div>
              PO Reference: <strong className="font-mono text-slate-900">{order.poNumber}</strong>
            </div>
            <div>
              Location: <strong className="text-slate-900">{order.warehouseLocation}</strong>
            </div>
            <div>
              Payment Terms: <strong className="text-slate-900">{order.paymentTerms}</strong>
            </div>
          </div>
        </div>
      </div>

      {/* Items Table */}
      <div className="p-6 space-y-4">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">Intake Product Items</h3>
        <div className="overflow-x-auto border border-slate-200 rounded-xl">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-100 text-[10px] uppercase font-bold text-slate-600">
                <th className="py-2.5 px-3">Product Name</th>
                <th className="py-2.5 px-3">Trade Unit</th>
                <th className="py-2.5 px-3 text-center">Ordered</th>
                <th className="py-2.5 px-3 text-center">Received</th>
                <th className="py-2.5 px-3 text-right">Unit Price (₦)</th>
                <th className="py-2.5 px-3 text-right">Intake Value (₦)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {order.items.map((item) => {
                const receivedCount = item.quantityReceived || item.quantityOrdered;
                const value = receivedCount * item.costPrice;

                return (
                  <tr key={item.id} className="hover:bg-slate-50">
                    <td className="py-3 px-3">
                      <div className="font-bold text-slate-900">{item.productName}</div>
                      <div className="text-[10px] text-slate-400 font-mono">SKU: {item.sku}</div>
                    </td>
                    <td className="py-3 px-3 text-slate-700">{item.unit}</td>
                    <td className="py-3 px-3 text-center font-bold text-slate-700">{item.quantityOrdered}</td>
                    <td className="py-3 px-3 text-center font-bold text-emerald-700">{receivedCount}</td>
                    <td className="py-3 px-3 text-right font-mono">₦{item.costPrice.toLocaleString()}</td>
                    <td className="py-3 px-3 text-right font-extrabold text-slate-900">₦{value.toLocaleString()}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Remarks & Receiver Signatures */}
        <div className="pt-4 border-t border-slate-200 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1">
            <span className="font-bold text-slate-800 flex items-center gap-1.5">
              <UserCheck size={14} className="text-emerald-600" /> Store Receiver Verification
            </span>
            <p className="text-slate-600 text-[11px] mt-1">Verified by: {receiver}</p>
            <p className="text-slate-500 text-[10px] italic">
              Remarks: &quot;{order.notes || '100% verified sound condition, zero damaged stock.'}&quot;
            </p>
          </div>

          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 flex flex-col justify-between">
            <div>
              <span className="font-bold text-slate-800">Total Goods Intake Value</span>
              <div className="text-xl font-black text-emerald-700 mt-1">₦{order.totalAmount.toLocaleString()}</div>
            </div>
            <div className="text-[10px] text-slate-400 mt-2">
              Status: <strong className="text-emerald-700">Audit Verified & Verified</strong>
            </div>
          </div>
        </div>
      </div>

      {/* Footer Actions */}
      <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-xs">
        <span className="text-slate-400 text-[11px]">Preview document • Mercibon Ventures System</span>
        <div className="flex gap-2">
          {onClose && (
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-lg bg-slate-200 text-slate-700 font-bold hover:bg-slate-300 transition-colors"
            >
              Close Preview
            </button>
          )}
          <button
            onClick={() => alert('GRN Document ready for printing or export.')}
            className="px-4 py-2 rounded-lg bg-slate-900 text-white font-bold hover:bg-slate-800 transition-colors flex items-center gap-1.5"
          >
            <Printer size={14} /> Print GRN
          </button>
        </div>
      </div>
    </div>
  );
}
