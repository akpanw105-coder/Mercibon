'use client';

import React, { useState } from 'react';
import type { PurchaseItemView, PurchaseView } from '@/lib/purchases-view';
import { PackageCheck, MapPin, Calendar, Tag, AlertCircle, FileCheck, Layers } from 'lucide-react';

interface StockReceivingCardProps {
  order: PurchaseView;
  onConfirmReceiving: (
    receivedItems: { itemId: string; qtyReceivedNow: number; batchNumber: string; expiryDate: string }[],
    receiverNotes: string,
    warehouse: string
  ) => Promise<boolean>;
}

function toDateInputValue(value: string | null | undefined): string {
  if (value && /^\d{4}-\d{2}-\d{2}/.test(value)) {
    return value.slice(0, 10);
  }
  return '2027-12-31';
}

export function StockReceivingCard({ order, onConfirmReceiving }: StockReceivingCardProps) {
  // Local state for intake quantities, batch numbers, and expiry dates
  const [intakeState, setIntakeState] = useState<
    Record<string, { qtyReceivedNow: number; batchNumber: string; expiryDate: string }>
  >(
    order.items.reduce((acc, item) => {
      const remaining = Math.max(0, item.quantityOrdered - item.quantityReceived);
      acc[item.id] = {
        qtyReceivedNow: remaining,
        batchNumber: item.batchNumber || `BATCH-${order.poNumber.slice(-3)}-${Date.now().toString().slice(-4)}`,
        expiryDate: toDateInputValue(item.expiryDate),
      };
      return acc;
    }, {} as Record<string, { qtyReceivedNow: number; batchNumber: string; expiryDate: string }>)
  );

  const [warehouse, setWarehouse] = useState(order.warehouseLocation || 'Calabar Central Depot - Store 1');
  const [receiverNotes, setReceiverNotes] = useState('Offloaded and verified 100% sound condition by store receiver.');
  const [isDone, setIsDone] = useState(false);

  const handleIntakeChange = (itemId: string, field: string, value: any) => {
    setIntakeState((prev) => ({
      ...prev,
      [itemId]: {
        ...prev[itemId],
        [field]: value,
      },
    }));
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = order.items.map((item) => ({
      itemId: item.id,
      qtyReceivedNow: intakeState[item.id]?.qtyReceivedNow || 0,
      batchNumber: intakeState[item.id]?.batchNumber || '',
      expiryDate: intakeState[item.id]?.expiryDate || '',
    }));

    const success = await onConfirmReceiving(payload, receiverNotes, warehouse);
    if (success) setIsDone(true);
  };

  if (isDone) {
    return (
      <div className="p-8 text-center bg-emerald-50 border border-emerald-200 rounded-2xl space-y-3">
        <div className="w-14 h-14 bg-emerald-600 text-white rounded-full flex items-center justify-center mx-auto shadow-md">
          <FileCheck size={28} />
        </div>
        <h3 className="text-lg font-extrabold text-emerald-900">Goods Intake Recorded Successfully!</h3>
        <p className="text-xs text-emerald-700 max-w-md mx-auto">
          Stock receiving has been verified. Goods Received Note (GRN) generated and logged in the Mercibon procurement audit trail.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleFormSubmit} className="space-y-6">
      {/* Receiving location & inspection note header */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 rounded-xl bg-slate-50 border border-slate-200/80 text-xs">
        <div className="space-y-1.5">
          <label className="block font-bold text-slate-800 flex items-center gap-1.5">
            <MapPin size={14} className="text-emerald-600" /> Receiving Warehouse / Store Location
          </label>
          <select
            value={warehouse}
            onChange={(e) => setWarehouse(e.target.value)}
            className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600"
          >
            <option value="Calabar Central Depot - Store 1">Calabar Central Depot - Store 1</option>
            <option value="Calabar Central Depot - Store 2">Calabar Central Depot - Store 2</option>
            <option value="Calabar Provision Store - Annex A">Calabar Provision Store - Annex A</option>
            <option value="Aba Branch Distribution Hub">Aba Branch Distribution Hub</option>
          </select>
        </div>

        <div className="space-y-1.5">
          <label className="block font-bold text-slate-800 flex items-center gap-1.5">
            <FileCheck size={14} className="text-emerald-600" /> Store Receiver Remarks & Inspection Notes
          </label>
          <input
            type="text"
            value={receiverNotes}
            onChange={(e) => setReceiverNotes(e.target.value)}
            placeholder="e.g. 100% sound condition, zero breakage during offloading"
            className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600"
          />
        </div>
      </div>

      {/* Items receiving table */}
      <div className="rounded-2xl bg-white border border-slate-200/80 shadow-sm overflow-hidden">
        <div className="p-4 bg-slate-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-2 font-bold text-sm">
            <PackageCheck size={18} className="text-emerald-400" />
            <span>Product Intake Verification</span>
          </div>
          <span className="text-xs text-slate-400 font-mono">PO: {order.poNumber}</span>
        </div>

        <div className="divide-y divide-slate-100">
          {order.items.map((item) => {
            const alreadyReceived = item.quantityReceived || 0;
            const remaining = Math.max(0, item.quantityOrdered - alreadyReceived);
            const currentIntake = intakeState[item.id] || {
              qtyReceivedNow: remaining,
              batchNumber: '',
              expiryDate: '',
            };

            return (
              <div key={item.id} className="p-4 sm:p-5 space-y-4 hover:bg-slate-50/50 transition-colors">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <h4 className="font-extrabold text-sm text-slate-900">{item.productName}</h4>
                    <div className="text-xs text-slate-500 flex items-center gap-3 mt-0.5">
                      <span>SKU: <strong className="font-mono text-slate-700">{item.sku}</strong></span>
                      <span>Unit: <strong className="text-slate-700">{item.unit}</strong></span>
                      <span>Unit Cost: <strong className="text-slate-700">₦{item.costPrice.toLocaleString()}</strong></span>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 text-xs bg-slate-100 px-3 py-1.5 rounded-lg border border-slate-200">
                    <div>
                      Ordered: <strong className="text-slate-900">{item.quantityOrdered}</strong>
                    </div>
                    <div className="text-slate-300">|</div>
                    <div>
                      Prev Received: <strong className="text-blue-700">{alreadyReceived}</strong>
                    </div>
                    <div className="text-slate-300">|</div>
                    <div>
                      Outstanding: <strong className="text-amber-700">{remaining}</strong>
                    </div>
                  </div>
                </div>

                {/* Intake inputs */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 text-xs">
                  {/* Quantity receiving now */}
                  <div className="space-y-1">
                    <label className="block font-bold text-slate-700">Quantity Receiving Now</label>
                    <input
                      type="number"
                      min={0}
                      max={item.quantityOrdered}
                      value={currentIntake.qtyReceivedNow}
                      onChange={(e) =>
                        handleIntakeChange(item.id, 'qtyReceivedNow', parseInt(e.target.value) || 0)
                      }
                      className="w-full px-3 py-2 bg-emerald-50/50 border border-emerald-300 rounded-lg font-extrabold text-slate-900 focus:ring-2 focus:ring-emerald-500/20"
                    />
                  </div>

                  {/* Batch number */}
                  <div className="space-y-1">
                    <label className="block font-semibold text-slate-600 flex items-center gap-1">
                      <Tag size={12} /> Batch / Lot Number (Placeholder)
                    </label>
                    <input
                      type="text"
                      value={currentIntake.batchNumber}
                      onChange={(e) => handleIntakeChange(item.id, 'batchNumber', e.target.value)}
                      placeholder="e.g. BATCH-2026-X99"
                      className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-800 font-mono text-xs"
                    />
                  </div>

                  {/* Expiry Date */}
                  <div className="space-y-1">
                    <label className="block font-semibold text-slate-600 flex items-center gap-1">
                      <Calendar size={12} /> Expiry Date (Optional Placeholder)
                    </label>
                    <input
                      type="date"
                      value={currentIntake.expiryDate}
                      onChange={(e) => handleIntakeChange(item.id, 'expiryDate', e.target.value)}
                      className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-800 text-xs"
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Submit button */}
      <div className="flex justify-end gap-3">
        <button
          type="submit"
          className="px-6 py-3 rounded-xl font-bold text-sm bg-emerald-600 hover:bg-emerald-700 text-white shadow-md active:scale-[0.98] transition-all flex items-center gap-2"
        >
          <PackageCheck size={18} /> Confirm Stock Receiving & Issue GRN
        </button>
      </div>
    </form>
  );
}
