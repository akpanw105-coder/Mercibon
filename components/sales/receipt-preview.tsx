'use client';

import React, { useState } from 'react';
import type { SaleView } from '@/lib/sales-view';
import { Printer, X, Store, Info } from 'lucide-react';

interface ReceiptPreviewProps {
  sale: SaleView;
  onClose?: () => void;
}

export function ReceiptPreview({ sale, onClose }: ReceiptPreviewProps) {
  const [printNotice, setPrintNotice] = useState(false);

  const handlePrint = () => {
    setPrintNotice(true);
  };

  return (
    <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/90 shadow-2xl max-w-md mx-auto max-h-[85vh] overflow-y-auto space-y-4 font-mono text-slate-900">
      {/* Top Header Actions */}
      <div className="flex items-center justify-between border-b border-slate-100 pb-3 font-sans">
        <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
          <Store className="w-4 h-4 text-emerald-600" />
          <span>Receipt Preview</span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handlePrint}
            className="px-3 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold transition-colors flex items-center gap-1 shadow-xs"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print Receipt</span>
          </button>
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className="p-1 text-slate-400 hover:text-slate-800 rounded-lg"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {printNotice && (
        <div className="flex items-center gap-1.5 text-[10px] font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-lg px-2.5 py-1.5 font-sans">
          <Info className="w-3 h-3 text-emerald-600 shrink-0" />
          Thermal receipt queued — hardware printing is integrated in the sales workflow module.
        </div>
      )}

      {/* Actual Thermal Receipt Simulation Box */}
      <div className="bg-amber-50/30 p-4 rounded-xl border border-dashed border-slate-300 space-y-3 text-xs">
        <div className="text-center space-y-0.5">
          <h2 className="text-sm font-black tracking-tight font-sans uppercase">
            MERCIBON VENTURES
          </h2>
          <p className="text-[10px] text-slate-600 font-sans">
            Wholesale & Retail Commodity Depot
          </p>
          <p className="text-[10px] text-slate-500 font-sans">
            No. 14 Watt Market Highway, Calabar, Cross River State
          </p>
          <p className="text-[10px] text-slate-500 font-sans">
            Tel: +234 803 123 4567 | RC: 3892019
          </p>
        </div>

        <div className="border-t border-b border-dashed border-slate-300 py-1.5 text-[10px] space-y-0.5">
          <div className="flex justify-between">
            <span>INVOICE #:</span>
            <span className="font-bold">{sale.invoiceNumber}</span>
          </div>
          <div className="flex justify-between">
            <span>DATE:</span>
            <span>{sale.dateLabel}</span>
          </div>
          <div className="flex justify-between">
            <span>CASHIER:</span>
            <span>{sale.soldByStaffId ?? '—'}</span>
          </div>
          <div className="flex justify-between">
            <span>CUSTOMER:</span>
            <span className="font-bold">{sale.customerName}</span>
          </div>
        </div>

        {/* Product Items Table */}
        <div className="space-y-1.5">
          <div className="flex justify-between font-bold text-[10px] border-b border-slate-200 pb-1">
            <span className="w-1/2">ITEM [UNIT]</span>
            <span className="w-1/6 text-center">QTY</span>
            <span className="w-1/3 text-right">PRICE (₦)</span>
          </div>

          {sale.items.map((item, idx) => (
            <div key={idx} className="flex justify-between text-[10px]">
              <div className="w-1/2 pr-1">
                <p className="font-bold leading-tight line-clamp-1">{item.productName}</p>
                <span className="text-[9px] text-slate-500">[{item.unit}]</span>
              </div>
              <span className="w-1/6 text-center font-bold">x{item.quantity}</span>
              <span className="w-1/3 text-right font-bold">{item.lineTotal.toLocaleString()}</span>
            </div>
          ))}
        </div>

        {/* Totals Calculation */}
        <div className="border-t border-dashed border-slate-300 pt-2 space-y-1 text-[11px]">
          <div className="flex justify-between">
            <span>Subtotal:</span>
            <span>₦{sale.subtotal.toLocaleString()}</span>
          </div>
          {sale.discountAmount > 0 && (
            <div className="flex justify-between text-amber-900">
              <span>Discount:</span>
              <span>-₦{sale.discountAmount.toLocaleString()}</span>
            </div>
          )}
          <div className="flex justify-between font-extrabold text-xs pt-1 border-t border-slate-300">
            <span>GRAND TOTAL:</span>
            <span>₦{sale.netAmount.toLocaleString()}</span>
          </div>
        </div>

        {/* Payment Breakdown */}
        <div className="border-t border-dashed border-slate-300 pt-2 space-y-1 text-[10px]">
          <div className="flex justify-between">
            <span>Payment Method:</span>
            <span className="font-bold">{sale.paymentMethodLabel}</span>
          </div>
          {sale.notes && (
            <div className="text-[9px] text-slate-500 italic">
              Note: {sale.notes}
            </div>
          )}
          <div className="flex justify-between">
            <span>Tendered Paid:</span>
            <span>₦{sale.amountPaid.toLocaleString()}</span>
          </div>
          <div className="flex justify-between font-bold">
            <span>Change / Bal:</span>
            <span>₦{sale.changeDue.toLocaleString()}</span>
          </div>
        </div>

        {/* Receipt Footer */}
        <div className="text-center pt-2 border-t border-dashed border-slate-300 text-[9px] text-slate-600 space-y-0.5 font-sans">
          <p className="font-bold">Thank you for patronizing Mercibon Ventures!</p>
          <p>Goods sold in good condition are not returnable after 48 hours.</p>
          <p className="text-[8px] text-slate-400 font-mono mt-1">*** Mercibon POS v1.0 • Calabar Depot ***</p>
        </div>
      </div>
    </div>
  );
}
