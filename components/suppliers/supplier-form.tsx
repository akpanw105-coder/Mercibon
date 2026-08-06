'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import type { SupplierView } from '@/lib/suppliers-view';
import { createSupplier, updateSupplier, type SupplierFormInput } from '@/lib/suppliers-actions';
import { Building2, User, Phone, Mail, MapPin, CreditCard, Save, ArrowLeft, Landmark, FileText } from 'lucide-react';

interface SupplierFormProps {
  initialData?: Partial<SupplierView>;
  onSubmitSuccess?: () => void;
}

export function SupplierForm({ initialData, onSubmitSuccess }: SupplierFormProps) {
  const router = useRouter();
  const isEdit = Boolean(initialData?.id);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const [formData, setFormData] = useState({
    companyName: initialData?.companyName || '',
    contactPerson: initialData?.contactPerson || '',
    phone: initialData?.phone || '',
    email: initialData?.email || '',
    address: initialData?.address || '',
    categoriesSupplied: initialData?.categoriesSupplied?.join(', ') || 'Sugar & Salt, Flour',
    paymentTerms: initialData?.paymentTerms || '30 Days Net',
    bankName: initialData?.bankDetails?.bankName || 'First Bank of Nigeria',
    accountName: initialData?.bankDetails?.accountName || '',
    accountNumber: initialData?.bankDetails?.accountNumber || '',
    notes: initialData?.notes || '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setIsSubmitting(true);

    const input: SupplierFormInput = {
      companyName: formData.companyName,
      contactPerson: formData.contactPerson,
      phone: formData.phone,
      email: formData.email,
      address: formData.address,
      categoriesSupplied: formData.categoriesSupplied
        .split(',')
        .map((cat) => cat.trim())
        .filter((cat) => cat.length > 0),
      paymentTerms: formData.paymentTerms as SupplierView['paymentTerms'],
      bankDetails: {
        bankName: formData.bankName,
        accountName: formData.accountName,
        accountNumber: formData.accountNumber,
      },
      notes: formData.notes,
    };

    const result = initialData?.id
      ? await updateSupplier(initialData.id, input)
      : await createSupplier(input);

    setIsSubmitting(false);

    if (result.error) {
      setErrorMessage(result.error.message);
      return;
    }

    if (onSubmitSuccess) {
      onSubmitSuccess();
    } else {
      router.push('/suppliers');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-4xl mx-auto">
      <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200/90 shadow-sm space-y-6">
        <div className="border-b border-slate-100 pb-4">
          <h2 className="text-lg font-black text-slate-900 tracking-tight">
            {initialData ? 'Edit Supplier Details' : 'Register New Vendor / Supplier'}
          </h2>
          <p className="text-xs text-slate-500">
            Configure manufacturer details, regional depot contacts, wholesale bank settlement details, and delivery terms.
          </p>
        </div>

        {/* Section 1: Company & Contact */}
        <div className="space-y-4">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
            <Building2 className="w-4 h-4 text-emerald-600" />
            1. Manufacturer / Supplier Identity
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-bold text-slate-800 block mb-1">
                Company / Trade Name <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <Building2 className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  value={formData.companyName}
                  onChange={(e) => setFormData({ ...formData, companyName: e.target.value })}
                  placeholder="e.g. Dangote Sugar & Salt Refinery Plc"
                  className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200/90 rounded-xl text-xs font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white transition-all"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-800 block mb-1">
                Contact Person / Regional Officer <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  value={formData.contactPerson}
                  onChange={(e) => setFormData({ ...formData, contactPerson: e.target.value })}
                  placeholder="e.g. Alhaji Usman Bello (Regional Manager)"
                  className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200/90 rounded-xl text-xs font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white transition-all"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Section 2: Contact Info */}
        <div className="space-y-4 pt-4 border-t border-slate-100">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
            <Phone className="w-4 h-4 text-emerald-600" />
            2. Contact & Regional Depot Location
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
                  placeholder="+234 803 112 9988"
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
                  placeholder="orders@supplier.com.ng"
                  className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200/90 rounded-xl text-xs font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white transition-all"
                />
              </div>
            </div>

            <div className="md:col-span-2">
              <label className="text-xs font-bold text-slate-800 block mb-1">
                Depot Address / Warehouse Location
              </label>
              <div className="relative">
                <MapPin className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <textarea
                  rows={2}
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  placeholder="e.g. Port Harcourt Distribution Depot / Calabar Port Area"
                  className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200/90 rounded-xl text-xs font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white transition-all"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Section 3: Categories & Terms */}
        <div className="space-y-4 pt-4 border-t border-slate-100">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
            <CreditCard className="w-4 h-4 text-emerald-600" />
            3. Supplied Categories & Payment Terms
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-bold text-slate-800 block mb-1">
                Categories Supplied (Comma Separated)
              </label>
              <input
                type="text"
                value={formData.categoriesSupplied}
                onChange={(e) => setFormData({ ...formData, categoriesSupplied: e.target.value })}
                placeholder="Sugar & Salt, Flour, Noodles"
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200/90 rounded-xl text-xs font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-slate-800 block mb-1">
                Payment Terms Agreed <span className="text-rose-500">*</span>
              </label>
                <select
                  value={formData.paymentTerms}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      paymentTerms: e.target.value as SupplierView['paymentTerms'],
                    })
                  }
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200/90 rounded-xl text-xs font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              >
                <option value="14 Days Net">14 Days Net</option>
                <option value="30 Days Net">30 Days Net</option>
                <option value="Cash on Delivery">Cash on Delivery</option>
                <option value="Advance Deposit">Advance Deposit</option>
              </select>
            </div>
          </div>
        </div>

        {/* Section 4: Bank Wire Settlement Details */}
        <div className="space-y-4 pt-4 border-t border-slate-100">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
            <Landmark className="w-4 h-4 text-emerald-600" />
            4. Official Settlement Bank Details
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="text-xs font-bold text-slate-800 block mb-1">Bank Name</label>
              <input
                type="text"
                value={formData.bankName}
                onChange={(e) => setFormData({ ...formData, bankName: e.target.value })}
                placeholder="e.g. First Bank of Nigeria"
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200/90 rounded-xl text-xs font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-slate-800 block mb-1">Account Name</label>
              <input
                type="text"
                value={formData.accountName}
                onChange={(e) => setFormData({ ...formData, accountName: e.target.value })}
                placeholder="e.g. Dangote Sugar Refinery Plc"
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200/90 rounded-xl text-xs font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-slate-800 block mb-1">
                Account Number (NUBAN)
              </label>
              <input
                type="text"
                value={formData.accountNumber}
                onChange={(e) => setFormData({ ...formData, accountNumber: e.target.value })}
                placeholder="2019485721"
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200/90 rounded-xl text-xs font-mono font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
          </div>
        </div>

        {/* Section 5: Notes */}
        <div className="space-y-4 pt-4 border-t border-slate-100">
          <label className="text-xs font-bold text-slate-800 block mb-1">
            Supplier Operations Notes / Logistics Terms
          </label>
          <textarea
            rows={3}
            value={formData.notes}
            onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
            placeholder="e.g. Delivers 30-ton trailers direct to Calabar Depot. Requires 4 days advance purchase order lead time."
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
            className="px-6 py-2.5 bg-slate-900 hover:bg-emerald-600 text-white rounded-xl text-xs font-black transition-all shadow-md flex items-center gap-2 uppercase tracking-wide disabled:opacity-50"
          >
            <Save className="w-4 h-4 text-emerald-400" />
            <span>{isSubmitting ? 'Saving Supplier...' : 'Save Supplier Record'}</span>
          </button>
        </div>
      </div>
    </form>
  );
}
