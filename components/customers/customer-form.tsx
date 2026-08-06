'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import type { CustomerView } from './customer-view';
import { createCustomer, updateCustomer } from '@/lib/customers-actions';
import { User, Building, Phone, Mail, MapPin, CreditCard, Save, ArrowLeft, Tag, FileText } from 'lucide-react';

interface CustomerFormProps {
  initialData?: Partial<CustomerView>;
  onSubmitSuccess?: () => void;
}

export function CustomerForm({ initialData, onSubmitSuccess }: CustomerFormProps) {
  const router = useRouter();
  const isEdit = Boolean(initialData?.id);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const [formData, setFormData] = useState({
    name: initialData?.name || '',
    businessName: initialData?.businessName || '',
    phone: initialData?.phone || '',
    email: initialData?.email || '',
    address: initialData?.address || '',
    customerType: initialData?.customerType || 'Retail Customer',
    creditLimit: initialData?.creditLimit || 0,
    preferredPaymentMethod: initialData?.preferredPaymentMethod || 'Cash',
    notes: initialData?.notes || '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setIsSubmitting(true);

    const input = {
      name: formData.name,
      businessName: formData.businessName,
      phone: formData.phone,
      email: formData.email,
      address: formData.address,
      customerType: formData.customerType as CustomerView['customerType'],
      creditLimit: formData.creditLimit,
      preferredPaymentMethod: formData.preferredPaymentMethod as CustomerView['preferredPaymentMethod'],
      notes: formData.notes,
    };

    const result = initialData?.id
      ? await updateCustomer(initialData.id, input)
      : await createCustomer(input);

    setIsSubmitting(false);

    if (result.error) {
      setErrorMessage(result.error.message);
      return;
    }

    if (onSubmitSuccess) {
      onSubmitSuccess();
    } else {
      router.push('/customers');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-4xl mx-auto">
      <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200/90 shadow-sm space-y-6">
        <div className="border-b border-slate-100 pb-4">
          <h2 className="text-lg font-black text-slate-900 tracking-tight">
            {initialData ? 'Edit Customer Account Details' : 'Register New Customer Account'}
          </h2>
          <p className="text-xs text-slate-500">
            Enter contact information, credit limit allocations, and preferred payment preferences.
          </p>
        </div>

        {/* Section 1: Personal & Business Info */}
        <div className="space-y-4">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
            <User className="w-4 h-4 text-emerald-600" />
            1. Identity & Business Details
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-bold text-slate-800 block mb-1">
                Full Name <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g. Chief Mrs. Grace Asuquo"
                  className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200/90 rounded-xl text-xs font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white transition-all"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-800 block mb-1">
                Business Name (Optional)
              </label>
              <div className="relative">
                <Building className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={formData.businessName}
                  onChange={(e) => setFormData({ ...formData, businessName: e.target.value })}
                  placeholder="e.g. Obong Royal Catering & Events"
                  className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200/90 rounded-xl text-xs font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white transition-all"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Section 2: Contact Details */}
        <div className="space-y-4 pt-4 border-t border-slate-100">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
            <Phone className="w-4 h-4 text-emerald-600" />
            2. Contact & Address
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-bold text-slate-800 block mb-1">
                Phone Number <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="tel"
                  required
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  placeholder="+234 803 123 4567"
                  className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200/90 rounded-xl text-xs font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white transition-all"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-800 block mb-1">Email Address</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="customer@example.com"
                  className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200/90 rounded-xl text-xs font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white transition-all"
                />
              </div>
            </div>

            <div className="md:col-span-2">
              <label className="text-xs font-bold text-slate-800 block mb-1">
                Physical Shop / Delivery Address
              </label>
              <div className="relative">
                <MapPin className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <textarea
                  rows={2}
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  placeholder="e.g. No. 42 Marion Road Extension, Calabar, Cross River State"
                  className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200/90 rounded-xl text-xs font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white transition-all"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Section 3: Customer Type & Credit Terms */}
        <div className="space-y-4 pt-4 border-t border-slate-100">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
            <CreditCard className="w-4 h-4 text-emerald-600" />
            3. Customer Classification & Store Credit Terms
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="text-xs font-bold text-slate-800 block mb-1">
                Customer Type <span className="text-rose-500">*</span>
              </label>
              <select
                value={formData.customerType}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    customerType: e.target.value as CustomerView['customerType'],
                  })
                }
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200/90 rounded-xl text-xs font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              >
                <option value="Walk-in Customer">Walk-in Customer</option>
                <option value="Retail Customer">Retail Customer</option>
                <option value="Wholesale Customer">Wholesale Customer</option>
                <option value="Credit Customer">Credit Customer</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-800 block mb-1">
                Credit Limit (NGN ₦)
              </label>
              <input
                type="number"
                min={0}
                step={50000}
                value={formData.creditLimit}
                onChange={(e) =>
                  setFormData({ ...formData, creditLimit: parseFloat(e.target.value) || 0 })
                }
                placeholder="0"
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200/90 rounded-xl text-xs font-mono font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-slate-800 block mb-1">
                Preferred Payment Channel
              </label>
              <select
                value={formData.preferredPaymentMethod}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    preferredPaymentMethod: e.target
                      .value as CustomerView['preferredPaymentMethod'],
                  })
                }
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200/90 rounded-xl text-xs font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              >
                <option value="Cash">Cash</option>
                <option value="Bank Transfer">Bank Transfer</option>
                <option value="POS Card">POS Card</option>
                <option value="Store Credit">Store Credit</option>
              </select>
            </div>
          </div>
        </div>

        {/* Section 4: Notes */}
        <div className="space-y-4 pt-4 border-t border-slate-100">
          <label className="text-xs font-bold text-slate-800 block mb-1">
            Internal Account Notes / Special Terms
          </label>
          <textarea
            rows={3}
            value={formData.notes}
            onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
            placeholder="e.g. Approved by Director for 30-day payment cycle on bulk commodity buys."
            className="w-full p-3 bg-slate-50 border border-slate-200/90 rounded-xl text-xs font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white transition-all"
          />
        </div>

        {/* Form Actions */}
        <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
          {errorMessage && (
            <p className="text-xs font-semibold text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2 mr-auto">
              {errorMessage}
            </p>
          )}
          <button
            type="button"
            onClick={() => router.back()}
            disabled={isSubmitting}
            className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-bold transition-colors flex items-center gap-1.5 disabled:opacity-50"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Cancel</span>
          </button>

          <button
            type="submit"
            disabled={isSubmitting}
            className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-black transition-all shadow-md flex items-center gap-2 uppercase tracking-wide disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            <span>{isSubmitting ? 'Saving Customer...' : 'Save Customer Profile'}</span>
          </button>
        </div>
      </div>
    </form>
  );
}
