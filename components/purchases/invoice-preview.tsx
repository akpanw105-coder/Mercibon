'use client';

import React from 'react';
import type { PurchaseView } from '@/lib/purchases-view';
import { ShoppingBag, CreditCard, Calendar, Building2, ShieldCheck, Printer, ArrowDownRight } from 'lucide-react';

interface InvoicePreviewProps {
  order: PurchaseView;
  onClose?: () => void;
}

export function InvoicePreview({ order, onClose }: InvoicePreviewProps) {
  return (
    <div className="bg-white rounded-2xl border border-slate-200/90 shadow-lg overflow-hidden max-w-3xl mx-auto my-4">
      {/* Top Header */}
      <div className="bg-slate-900 text-white p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2 text-emerald-400 font-black text-lg">
            <ShoppingBag size={22} /> MERCIBON VENTURES
          </div>
          <p className="text-xs text-slate-400 mt-0.5">PURCHASE ORDER INVOICE LEDGER</p>
        </div>
        <div className="text-left sm:text-right">
          <div className="font-mono font-bold text-sm text-emerald-400">{order.poNumber}</div>
          <div className="text-[11px] text-slate-400 mt-0.5">Issued: {order.orderDate}</div>
        </div>
      </div>

      {/* Invoice Details Meta */}
      <div className="p-6 bg-slate-50/70 border-b border-slate-200/80 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
        <div className="p-3 bg-white rounded-xl border border-slate-200 space-y-1">
          <span className="font-extrabold text-[10px] uppercase text-slate-400 tracking-wider">VENDOR SUPPLIER</span>
          <div className="font-bold text-slate-900 text-sm">{order.supplierName}</div>
          <div className="text-slate-600">Attn: {order.supplierContact}</div>
          <div className="text-slate-600">Phone: {order.supplierPhone}</div>
          <div className="text-slate-600">{order.supplierAddress}</div>
        </div>

        <div className="p-3 bg-white rounded-xl border border-slate-200 space-y-1">
          <span className="font-extrabold text-[10px] uppercase text-slate-400 tracking-wider">PURCHASER DETAILS</span>
          <div className="font-bold text-slate-900 text-sm">Mercibon Ventures</div>
          <div className="text-slate-600">Buyer: Mercy Edet John (Managing Director)</div>
          <div className="text-slate-600">Delivery Warehouse: {order.warehouseLocation}</div>
          <div className="text-slate-600">
            Expected Delivery: <strong className="text-slate-900">{order.expectedDeliveryDate}</strong>
          </div>
        </div>
      </div>

      {/* Line items table */}
      <div className="p-6 space-y-4">
        <div className="overflow-x-auto border border-slate-200 rounded-xl">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-100 text-[10px] uppercase font-bold text-slate-600">
                <th className="py-2.5 px-3">Item Description</th>
                <th className="py-2.5 px-3">Trade Unit</th>
                <th className="py-2.5 px-3 text-center">Qty</th>
                <th className="py-2.5 px-3 text-right">Unit Price (₦)</th>
                <th className="py-2.5 px-3 text-right">Amount (₦)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium text-slate-800">
              {order.items.map((item) => (
                <tr key={item.id} className="hover:bg-slate-50">
                  <td className="py-3 px-3">
                    <div className="font-bold text-slate-900">{item.productName}</div>
                    <div className="text-[10px] text-slate-400 font-mono">SKU: {item.sku}</div>
                  </td>
                  <td className="py-3 px-3">{item.unit}</td>
                  <td className="py-3 px-3 text-center font-bold">{item.quantityOrdered}</td>
                  <td className="py-3 px-3 text-right font-mono">₦{item.costPrice.toLocaleString()}</td>
                  <td className="py-3 px-3 text-right font-bold text-slate-900">
                    ₦{item.lineTotal.toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Calculation breakdown */}
        <div className="flex flex-col sm:flex-row justify-between items-start gap-4 pt-3 text-xs">
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1 max-w-xs">
            <span className="font-bold text-slate-800 flex items-center gap-1.5">
              <CreditCard size={14} className="text-emerald-600" /> Settlement Terms
            </span>
            <div className="text-slate-600 text-[11px]">Terms: {order.paymentTerms}</div>
            <div className="text-slate-600 text-[11px]">Amount Paid: ₦{order.amountPaid.toLocaleString()}</div>
          </div>

          <div className="w-full sm:w-64 space-y-1.5 border-t sm:border-t-0 pt-3 sm:pt-0">
            <div className="flex justify-between text-slate-600">
              <span>Subtotal:</span>
              <span className="font-semibold text-slate-900">₦{order.subtotal.toLocaleString()}</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Freight Charge:</span>
              <span className="font-semibold text-slate-900">₦{order.freightCharge.toLocaleString()}</span>
            </div>
            <div className="flex justify-between text-sm font-black text-slate-900 pt-2 border-t border-slate-200">
              <span>Total PO Value:</span>
              <span className="text-emerald-700">₦{order.totalAmount.toLocaleString()}</span>
            </div>
            <div className="flex justify-between text-xs font-bold text-rose-600">
              <span>Outstanding Payable:</span>
              <span>₦{order.outstandingBalance.toLocaleString()}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Footer Actions */}
      <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-xs">
        <span className="text-slate-400 text-[11px]">PO Invoice Preview • Mercibon Ventures</span>
        <div className="flex gap-2">
          {onClose && (
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-lg bg-slate-200 text-slate-700 font-bold hover:bg-slate-300 transition-colors"
            >
              Close
            </button>
          )}
          <button
            onClick={() => alert('Purchase Order Invoice sent to printer.')}
            className="px-4 py-2 rounded-lg bg-emerald-600 text-white font-bold hover:bg-emerald-700 transition-colors flex items-center gap-1.5"
          >
            <Printer size={14} /> Print Invoice
          </button>
        </div>
      </div>
    </div>
  );
}
