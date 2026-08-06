'use client';

import React, { useState } from 'react';
import type { SupplierDeliveryView, SupplierTransactionView } from '@/lib/suppliers-view';
import { Truck, DollarSign, Calendar, FileText, CheckCircle2, ArrowDownRight, Landmark } from 'lucide-react';

interface SupplierTransactionHistoryProps {
  deliveries: SupplierDeliveryView[];
  transactions: SupplierTransactionView[];
  outstandingPayable: number;
}

export function SupplierTransactionHistory({
  deliveries,
  transactions,
  outstandingPayable,
}: SupplierTransactionHistoryProps) {
  const [activeTab, setActiveTab] = useState<'deliveries' | 'payments'>('deliveries');
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentAmount, setPaymentAmount] = useState(outstandingPayable);
  const [paymentMethod, setPaymentMethod] = useState('Bank Wire Transfer');
  const [paymentNote, setPaymentNote] = useState('');

  const handleRecordPayment = (e: React.FormEvent) => {
    e.preventDefault();
    alert(`Vendor payment of ₦${paymentAmount.toLocaleString()} recorded!`);
    setShowPaymentModal(false);
  };

  return (
    <div className="bg-white rounded-2xl p-5 border border-slate-200/90 shadow-sm space-y-4">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
        <div className="flex items-center gap-2">
          <Truck className="w-5 h-5 text-emerald-600" />
          <h3 className="text-sm font-extrabold text-slate-900 tracking-tight">
            Stock Intake & Settlement Ledger
          </h3>
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          {outstandingPayable > 0 && (
            <button
              onClick={() => {
                setPaymentAmount(outstandingPayable);
                setShowPaymentModal(true);
              }}
              className="w-full sm:w-auto px-3.5 py-1.5 bg-slate-900 hover:bg-emerald-600 text-white rounded-xl text-xs font-black shadow-xs transition-all flex items-center justify-center gap-1.5"
            >
              <DollarSign className="w-3.5 h-3.5 text-emerald-400" />
              <span>Record Vendor Settlement</span>
            </button>
          )}

          <div className="flex items-center bg-slate-100 p-0.5 rounded-xl border border-slate-200 text-xs font-bold">
            <button
              onClick={() => setActiveTab('deliveries')}
              className={`px-3 py-1 rounded-lg transition-all ${
                activeTab === 'deliveries'
                  ? 'bg-white text-emerald-800 shadow-2xs'
                  : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              Deliveries ({deliveries.length})
            </button>
            <button
              onClick={() => setActiveTab('payments')}
              className={`px-3 py-1 rounded-lg transition-all ${
                activeTab === 'payments'
                  ? 'bg-white text-emerald-800 shadow-2xs'
                  : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              Payments & Ledger ({transactions.length})
            </button>
          </div>
        </div>
      </div>

      {/* Deliveries Tab */}
      {activeTab === 'deliveries' && (
        <div className="overflow-x-auto">
          {deliveries.length === 0 ? (
            <p className="text-xs text-slate-400 italic py-6 text-center">
              No delivery records found for this supplier.
            </p>
          ) : (
            <table className="w-full text-left text-xs text-slate-700">
              <thead className="bg-slate-50 text-[10px] font-bold uppercase tracking-wider text-slate-400 border-b border-slate-200/80">
                <tr>
                  <th className="py-2.5 px-3">Delivery Note</th>
                  <th className="py-2.5 px-3">PO Number</th>
                  <th className="py-2.5 px-3">Date</th>
                  <th className="py-2.5 px-3">Items Delivered</th>
                  <th className="py-2.5 px-3 text-right">Total Invoice (NGN)</th>
                  <th className="py-2.5 px-3 text-center">Verification</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {deliveries.map((d) => (
                  <tr key={d.deliveryNoteNo} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3 px-3 font-mono font-bold text-slate-900">
                      {d.deliveryNoteNo}
                    </td>
                    <td className="py-3 px-3 font-mono font-semibold text-slate-600">
                      {d.poNumber}
                    </td>
                    <td className="py-3 px-3 text-slate-500 text-[11px] font-medium">{d.date}</td>
                    <td className="py-3 px-3 font-medium text-slate-800">{d.itemsSummary}</td>
                    <td className="py-3 px-3 text-right font-black font-mono text-slate-900">
                      ₦{d.totalAmount.toLocaleString()}
                    </td>
                    <td className="py-3 px-3 text-center">
                      <span className="inline-block text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-300">
                        {d.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* Transactions Tab */}
      {activeTab === 'payments' && (
        <div className="overflow-x-auto">
          {transactions.length === 0 ? (
            <p className="text-xs text-slate-400 italic py-6 text-center">
              No financial settlements logged yet.
            </p>
          ) : (
            <table className="w-full text-left text-xs text-slate-700">
              <thead className="bg-slate-50 text-[10px] font-bold uppercase tracking-wider text-slate-400 border-b border-slate-200/80">
                <tr>
                  <th className="py-2.5 px-3">Reference No.</th>
                  <th className="py-2.5 px-3">Date</th>
                  <th className="py-2.5 px-3">Type</th>
                  <th className="py-2.5 px-3">Method / Note</th>
                  <th className="py-2.5 px-3 text-right">Amount (NGN)</th>
                  <th className="py-2.5 px-3 text-right">Outstanding Balance</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {transactions.map((tx) => (
                  <tr key={tx.referenceNo} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3 px-3 font-mono font-bold text-slate-900">
                      {tx.referenceNo}
                    </td>
                    <td className="py-3 px-3 text-slate-500 text-[11px] font-medium">{tx.date}</td>
                    <td className="py-3 px-3">
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          tx.type === 'Payment Sent'
                            ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                            : 'bg-slate-100 text-slate-700 border border-slate-300'
                        }`}
                      >
                        {tx.type}
                      </span>
                    </td>
                    <td className="py-3 px-3 font-semibold text-slate-700">
                      {tx.method || tx.notes || '-'}
                    </td>
                    <td
                      className={`py-3 px-3 text-right font-black font-mono ${
                        tx.type === 'Payment Sent' ? 'text-emerald-700' : 'text-slate-900'
                      }`}
                    >
                      {tx.type === 'Payment Sent' ? '-' : ''}₦{tx.amount.toLocaleString()}
                    </td>
                    <td className="py-3 px-3 text-right font-mono font-bold text-slate-600">
                      ₦{tx.balanceAfter.toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* Record Payment Modal */}
      {showPaymentModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4 animate-in fade-in zoom-in duration-150">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h4 className="text-sm font-black text-slate-900">Record Vendor Settlement</h4>
              <button
                onClick={() => setShowPaymentModal(false)}
                className="text-slate-400 hover:text-slate-700 font-bold text-sm"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleRecordPayment} className="space-y-4">
              <div className="bg-rose-50 p-3 rounded-xl border border-rose-200 text-xs">
                <span className="text-rose-800 font-bold block">Current Payable Balance:</span>
                <span className="text-base font-black font-mono text-rose-950">
                  ₦{outstandingPayable.toLocaleString()}
                </span>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-800 block mb-1">
                  Settlement Amount (NGN)
                </label>
                <input
                  type="number"
                  required
                  min={100}
                  max={outstandingPayable}
                  value={paymentAmount}
                  onChange={(e) => setPaymentAmount(parseFloat(e.target.value) || 0)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono font-extrabold text-slate-900"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-800 block mb-1">
                  Payment Method
                </label>
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900"
                >
                  <option value="Bank Wire Transfer">Bank Wire Transfer</option>
                  <option value="Direct Cheque">Direct Cheque</option>
                  <option value="Cash Deposit">Cash Deposit</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-800 block mb-1">
                  Reference / Wire Advice Note
                </label>
                <input
                  type="text"
                  value={paymentNote}
                  onChange={(e) => setPaymentNote(e.target.value)}
                  placeholder="e.g. Wire Ref #TX-889123 to First Bank"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowPaymentModal(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-slate-900 hover:bg-emerald-600 text-white rounded-xl text-xs font-extrabold shadow-sm"
                >
                  Confirm & Update Payable
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
