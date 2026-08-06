'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import type { CustomerPaymentView, CustomerPurchaseView } from './customer-view';
import { recordCustomerDebtPayment } from '@/lib/customers-actions';
import { Receipt, DollarSign, Calendar, CreditCard, ArrowDownRight, CheckCircle2, ShieldAlert } from 'lucide-react';

interface CustomerPurchaseHistoryProps {
  customerId: string;
  purchases: CustomerPurchaseView[];
  payments: CustomerPaymentView[];
  outstandingBalance: number;
}

export function CustomerPurchaseHistory({
  customerId,
  purchases,
  payments,
  outstandingBalance,
}: CustomerPurchaseHistoryProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<'purchases' | 'payments'>('purchases');
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [paymentError, setPaymentError] = useState('');
  const [paymentAmount, setPaymentAmount] = useState(outstandingBalance);
  const [paymentMethod, setPaymentMethod] = useState('Bank Transfer (Moniepoint)');
  const [paymentNote, setPaymentNote] = useState('');

  const handleRecordPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    setPaymentError('');
    setIsRecording(true);

    const result = await recordCustomerDebtPayment(customerId, {
      amount: paymentAmount,
      method: paymentMethod,
      note: paymentNote,
    });

    setIsRecording(false);

    if (result.error) {
      setPaymentError(result.error.message);
      return;
    }

    setShowPaymentModal(false);
    router.refresh();
  };

  return (
    <div className="bg-white rounded-2xl p-5 border border-slate-200/90 shadow-sm space-y-4">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
        <div className="flex items-center gap-2">
          <Receipt className="w-5 h-5 text-emerald-600" />
          <h3 className="text-sm font-extrabold text-slate-900 tracking-tight">
            Transactions & Payment Ledger
          </h3>
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          {outstandingBalance > 0 && (
            <button
              onClick={() => {
                setPaymentAmount(outstandingBalance);
                setShowPaymentModal(true);
              }}
              className="w-full sm:w-auto px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-black shadow-xs transition-all flex items-center justify-center gap-1.5"
            >
              <DollarSign className="w-3.5 h-3.5" />
              <span>Record Debt Payment</span>
            </button>
          )}

          <div className="flex items-center bg-slate-100 p-0.5 rounded-xl border border-slate-200 text-xs font-bold">
            <button
              onClick={() => setActiveTab('purchases')}
              className={`px-3 py-1 rounded-lg transition-all ${
                activeTab === 'purchases'
                  ? 'bg-white text-emerald-800 shadow-2xs'
                  : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              Sales Invoices ({purchases.length})
            </button>
            <button
              onClick={() => setActiveTab('payments')}
              className={`px-3 py-1 rounded-lg transition-all ${
                activeTab === 'payments'
                  ? 'bg-white text-emerald-800 shadow-2xs'
                  : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              Debt Receipts ({payments.length})
            </button>
          </div>
        </div>
      </div>

      {/* Tab 1: Purchases History Table */}
      {activeTab === 'purchases' && (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-700">
            <thead className="bg-slate-50 text-[10px] font-bold uppercase tracking-wider text-slate-400 border-b border-slate-200/80">
              <tr>
                <th className="py-2.5 px-3">Invoice No.</th>
                <th className="py-2.5 px-3">Date</th>
                <th className="py-2.5 px-3">Items Summary</th>
                <th className="py-2.5 px-3">Payment Method</th>
                <th className="py-2.5 px-3 text-right">Amount (NGN)</th>
                <th className="py-2.5 px-3 text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {purchases.map((inv) => (
                <tr key={inv.invoiceNo} className="hover:bg-slate-50/80 transition-colors">
                  <td className="py-3 px-3 font-mono font-bold text-slate-900">{inv.invoiceNo}</td>
                  <td className="py-3 px-3 text-slate-500 text-[11px] font-medium">{inv.date}</td>
                  <td className="py-3 px-3 font-medium text-slate-800">{inv.itemsSummary}</td>
                  <td className="py-3 px-3 font-semibold text-slate-600">{inv.paymentMethod}</td>
                  <td className="py-3 px-3 text-right font-black font-mono text-slate-900">
                    ₦{inv.amount.toLocaleString()}
                  </td>
                  <td className="py-3 px-3 text-center">
                    <span
                      className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        inv.status === 'Completed'
                          ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                          : inv.status === 'Credit Pending'
                          ? 'bg-amber-100 text-amber-800 border border-amber-300'
                          : 'bg-slate-100 text-slate-700 border border-slate-300'
                      }`}
                    >
                      {inv.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Tab 2: Payments / Debt Receipts Table */}
      {activeTab === 'payments' && (
        <div className="overflow-x-auto">
          {payments.length === 0 ? (
            <p className="text-xs text-slate-400 italic py-6 text-center">
              No debt receipts recorded for this customer yet.
            </p>
          ) : (
            <table className="w-full text-left text-xs text-slate-700">
              <thead className="bg-slate-50 text-[10px] font-bold uppercase tracking-wider text-slate-400 border-b border-slate-200/80">
                <tr>
                  <th className="py-2.5 px-3">Receipt No.</th>
                  <th className="py-2.5 px-3">Date</th>
                  <th className="py-2.5 px-3">Payment Method</th>
                  <th className="py-2.5 px-3">Payment Note</th>
                  <th className="py-2.5 px-3 text-right">Amount Settled (NGN)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {payments.map((rct) => (
                  <tr key={rct.receiptNo} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3 px-3 font-mono font-bold text-slate-900">{rct.receiptNo}</td>
                    <td className="py-3 px-3 text-slate-500 text-[11px] font-medium">{rct.date}</td>
                    <td className="py-3 px-3 font-semibold text-slate-800">{rct.method}</td>
                    <td className="py-3 px-3 text-slate-600 font-medium">{rct.note}</td>
                    <td className="py-3 px-3 text-right font-black font-mono text-emerald-700">
                      +₦{rct.amount.toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* Record Debt Payment Modal */}
      {showPaymentModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4 animate-in fade-in zoom-in duration-150">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h4 className="text-sm font-black text-slate-900">Record Customer Debt Payment</h4>
              <button
                onClick={() => setShowPaymentModal(false)}
                className="text-slate-400 hover:text-slate-700 font-bold text-sm"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleRecordPayment} className="space-y-4">
              <div className="bg-amber-50 p-3 rounded-xl border border-amber-200 text-xs">
                <span className="text-amber-800 font-bold block">Current Debt Balance:</span>
                <span className="text-base font-black font-mono text-amber-950">
                  ₦{outstandingBalance.toLocaleString()}
                </span>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-800 block mb-1">
                  Amount Paying Now (NGN)
                </label>
                <input
                  type="number"
                  required
                  min={100}
                  max={outstandingBalance}
                  value={paymentAmount}
                  onChange={(e) => setPaymentAmount(parseFloat(e.target.value) || 0)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono font-extrabold text-slate-900"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-800 block mb-1">
                  Payment Method / Channel
                </label>
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900"
                >
                  <option value="Bank Transfer (Moniepoint)">Bank Transfer (Moniepoint)</option>
                  <option value="Bank Transfer (Zenith)">Bank Transfer (Zenith)</option>
                  <option value="Cash at Till">Cash at Till</option>
                  <option value="POS Card Swipe">POS Card Swipe</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-800 block mb-1">Receipt Note</label>
                <input
                  type="text"
                  value={paymentNote}
                  onChange={(e) => setPaymentNote(e.target.value)}
                  placeholder="e.g. Cleared June 2026 balance"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900"
                />
              </div>

              {paymentError && (
                <div className="p-3 bg-rose-50 rounded-xl border border-rose-200 text-xs text-rose-800 font-semibold">
                  {paymentError}
                </div>
              )}

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowPaymentModal(false)}
                  disabled={isRecording}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isRecording}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-extrabold shadow-sm disabled:opacity-50"
                >
                  {isRecording ? 'Recording Payment...' : 'Confirm & Generate Receipt'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
