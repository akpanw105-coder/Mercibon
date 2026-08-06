'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { EXPENSE_CATEGORIES, ExpenseCategoryView, PAYMENT_METHOD_OPTIONS } from '@/lib/finance-view';
import {
  Receipt,
  Calendar,
  CreditCard,
  User,
  Building,
  FileText,
  Upload,
  CheckCircle2,
  Info,
  X,
} from 'lucide-react';

export function ExpenseForm() {
  const router = useRouter();

  const [category, setCategory] = useState<ExpenseCategoryView>('Transportation');
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState<number | ''>('');
  const [paymentMethod, setPaymentMethod] = useState<string>('Cash');
  const [expenseDate, setExpenseDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [vendor, setVendor] = useState('');
  const [receiptNumber, setReceiptNumber] = useState('');
  const [notes, setNotes] = useState('');
  const [attachedFileName, setAttachedFileName] = useState<string | null>(null);
  const [formError, setFormError] = useState('');
  const [notice, setNotice] = useState('');

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setAttachedFileName(e.target.files[0].name);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    if (!description.trim() || !amount || amount <= 0) {
      setFormError('Please fill in a valid expense description and amount.');
      return;
    }
    setNotice(
      'Recording expenses requires a write-enabled server action, which is not wired up yet. ' +
        'The Finance module is currently read-only — expense entries are created by the Purchases module, ' +
        'and income entries by the Sales module.',
    );
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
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

      {/* Main Form Card */}
      <form onSubmit={handleSubmit} className="p-4 sm:p-6 rounded-2xl bg-white border border-slate-200/80 shadow-sm space-y-5">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <div>
            <h2 className="text-base font-black text-slate-900 flex items-center gap-2">
              <Receipt className="text-emerald-600" size={20} /> Record New Operational Expense
            </h2>
            <p className="text-xs text-slate-500">
              Log shop expenses, transport charges, fuel, salaries, or maintenance costs.
            </p>
          </div>
        </div>

        {/* Inline validation error */}
        {formError && (
          <div className="bg-rose-50 border border-rose-200 text-rose-800 rounded-xl px-4 py-2.5 text-xs font-bold">
            {formError}
          </div>
        )}

        {/* Category & Amount */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div className="space-y-1.5">
            <label className="block font-bold text-slate-700">Expense Category *</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as ExpenseCategoryView)}
              className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
            >
              {EXPENSE_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="block font-bold text-slate-700">Amount (₦) *</label>
            <input
              type="number"
              min="1"
              value={amount}
              onChange={(e) => setAmount(e.target.value === '' ? '' : Number(e.target.value))}
              placeholder="e.g. 45,000"
              className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl font-bold text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
              required
            />
          </div>
        </div>

        {/* Description */}
        <div className="space-y-1.5 text-xs">
          <label className="block font-bold text-slate-700">Expense Description *</label>
          <input
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Detailed description (e.g., Diesel fuel for shop generator refuel...)"
            className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
            required
          />
        </div>

        {/* Payment Method & Category note */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div className="space-y-1.5">
            <label className="block font-bold text-slate-700 flex items-center gap-1.5">
              <CreditCard size={13} className="text-slate-400" /> Payment Method *
            </label>
            <select
              value={paymentMethod}
              onChange={(e) => setPaymentMethod(e.target.value)}
              className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
            >
              {PAYMENT_METHOD_OPTIONS.map((method) => (
                <option key={method} value={method}>
                  {method}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="block font-bold text-slate-700 flex items-center gap-1.5">
              <User size={13} className="text-slate-400" /> Paid By / Staff ID
            </label>
            <input
              type="text"
              placeholder="e.g., Mercy Edet John (MD)"
              className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
            />
          </div>
        </div>

        {/* Date & Vendor */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div className="space-y-1.5">
            <label className="block font-bold text-slate-700 flex items-center gap-1.5">
              <Calendar size={13} className="text-slate-400" /> Expense Date *
            </label>
            <input
              type="date"
              value={expenseDate}
              onChange={(e) => setExpenseDate(e.target.value)}
              className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block font-bold text-slate-700 flex items-center gap-1.5">
              <Building size={13} className="text-slate-400" /> Vendor / Service Provider (Optional)
            </label>
            <input
              type="text"
              value={vendor}
              onChange={(e) => setVendor(e.target.value)}
              placeholder="e.g., NIPCO Filling Station / Calabar Logistics"
              className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
            />
          </div>
        </div>

        {/* Receipt Number */}
        <div className="space-y-1.5 text-xs">
          <label className="block font-bold text-slate-700 flex items-center gap-1.5">
            <FileText size={13} className="text-slate-400" /> Vendor Receipt / Paper Reference # (Optional)
          </label>
          <input
            type="text"
            value={receiptNumber}
            onChange={(e) => setReceiptNumber(e.target.value)}
            placeholder="e.g., RCP-9912 or PHED-44129"
            className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl font-mono text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
          />
        </div>

        {/* Notes */}
        <div className="space-y-1.5 text-xs">
          <label className="block font-bold text-slate-700">Internal Remarks & Notes</label>
          <textarea
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Additional details regarding this disbursement..."
            className="w-full p-3 bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 text-slate-800"
          />
        </div>

        {/* Receipt Attachment UI */}
        <div className="space-y-1.5 text-xs">
          <label className="block font-bold text-slate-700">Upload Receipt Attachment (UI Only)</label>
          <div className="border-2 border-dashed border-slate-200 rounded-2xl p-4 text-center hover:border-emerald-500 transition-colors bg-slate-50/50">
            <input
              type="file"
              id="file-upload"
              onChange={handleFileUpload}
              className="hidden"
            />
            <label htmlFor="file-upload" className="cursor-pointer space-y-1 block">
              <Upload size={24} className="mx-auto text-slate-400" />
              {attachedFileName ? (
                <div className="font-bold text-emerald-700 flex items-center justify-center gap-1">
                  <CheckCircle2 size={14} /> Attached: {attachedFileName}
                </div>
              ) : (
                <>
                  <p className="font-bold text-slate-700">Click to upload photo or receipt PDF</p>
                  <p className="text-[10px] text-slate-400">Supports PNG, JPG, PDF up to 5MB</p>
                </>
              )}
            </label>
          </div>
        </div>

        {/* Submit Button */}
        <div className="pt-3 flex flex-col sm:flex-row sm:justify-end gap-3">
          <button
            type="button"
            onClick={() => router.push('/finance/expenses')}
            className="px-5 py-2.5 rounded-xl font-bold text-xs bg-slate-100 text-slate-700 hover:bg-slate-200 transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-6 py-2.5 rounded-xl font-extrabold text-xs bg-emerald-600 text-white shadow-md hover:bg-emerald-700 transition-colors flex items-center gap-1.5"
          >
            Record & Approve Expense
          </button>
        </div>
      </form>
    </div>
  );
}
