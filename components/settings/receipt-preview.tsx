'use client';

import React from 'react';
import { BusinessConfig, POSConfig } from '@/lib/mock-settings-data';
import { Printer, CheckCircle2 } from 'lucide-react';

interface ReceiptPreviewProps {
  business: BusinessConfig;
  pos: POSConfig;
}

export function ReceiptPreview({ business, pos }: ReceiptPreviewProps) {
  return (
    <div className="bg-slate-100 dark:bg-slate-950 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-3">
      <div className="flex items-center justify-between text-xs font-bold text-slate-500">
        <span className="flex items-center gap-1.5">
          <Printer className="w-4 h-4 text-emerald-600" /> Thermal Receipt Live Output Preview ({pos.receiptWidth})
        </span>
        <span className="text-[10px] bg-slate-200 dark:bg-slate-800 px-2 py-0.5 rounded font-mono">
          {pos.receiptPrinter}
        </span>
      </div>

      {/* Simulated Thermal Paper Slip */}
      <div className="bg-white text-slate-900 font-mono text-[11px] p-5 rounded-lg shadow-md max-w-xs mx-auto border border-slate-300 space-y-3 leading-tight">
        {/* Header */}
        <div className="text-center space-y-1 pb-2 border-b border-dashed border-slate-300">
          <h3 className="text-sm font-black uppercase tracking-wider">{business.name}</h3>
          <p className="text-[10px]">{business.tagline}</p>
          <p className="text-[10px]">{business.address}, {business.city}</p>
          <p className="text-[10px]">Tel: {business.phone}</p>
          <p className="text-[10px]">TIN: {business.tinNumber}</p>
        </div>

        {/* Transaction Meta */}
        <div className="text-[10px] space-y-0.5 border-b border-dashed border-slate-300 pb-2">
          <div className="flex justify-between">
            <span>RECEIPT #:</span>
            <span className="font-bold">REC-MVC-2026-9041</span>
          </div>
          <div className="flex justify-between">
            <span>DATE / TIME:</span>
            <span>02/08/2026 14:22 WAT</span>
          </div>
          <div className="flex justify-between">
            <span>CASHIER:</span>
            <span>{pos.defaultCashier}</span>
          </div>
          <div className="flex justify-between">
            <span>PAYMENT METHOD:</span>
            <span className="font-bold">{pos.defaultPaymentMethod}</span>
          </div>
        </div>

        {/* Items Table */}
        <div className="space-y-1.5 border-b border-dashed border-slate-300 pb-2 text-[10px]">
          <div className="flex justify-between font-bold border-b border-slate-200 pb-1">
            <span>ITEM</span>
            <span>QTY x PRICE</span>
            <span>AMT (₦)</span>
          </div>
          <div className="flex justify-between">
            <span>Mama Gold Rice 50kg</span>
            <span>2 x ₦88,000</span>
            <span>176,000</span>
          </div>
          <div className="flex justify-between">
            <span>Indomie Onion Bag</span>
            <span>5 x ₦12,500</span>
            <span>62,500</span>
          </div>
        </div>

        {/* Totals */}
        <div className="space-y-1 text-[11px] pt-1">
          <div className="flex justify-between">
            <span>SUBTOTAL:</span>
            <span>₦238,500</span>
          </div>
          {business.vatEnabled && (
            <div className="flex justify-between text-[10px] text-slate-600">
              <span>VAT ({business.taxRate}%):</span>
              <span>₦17,887.50</span>
            </div>
          )}
          <div className="flex justify-between text-xs font-black pt-1 border-t border-slate-400">
            <span>TOTAL PAID:</span>
            <span>₦{business.vatEnabled ? '256,387.50' : '238,500.00'}</span>
          </div>
        </div>

        {/* Footer Note */}
        <div className="text-center text-[9px] text-slate-600 pt-2 border-t border-dashed border-slate-300 leading-tight">
          <p>{business.receiptFooterNote}</p>
          <p className="mt-1 font-bold">*** POWERED BY MERCIBON RBMS ***</p>
        </div>
      </div>
    </div>
  );
}
