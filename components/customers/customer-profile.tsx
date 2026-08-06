'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import type { CustomerView } from './customer-view';
import { CustomerStatusBadge } from './customer-status-badge';
import { CreditSummary } from './credit-summary';
import { CustomerPurchaseHistory } from './customer-purchase-history';
import { deleteCustomer } from '@/lib/customers-actions';
import {
  User,
  Building,
  Phone,
  Mail,
  MapPin,
  Calendar,
  Edit,
  ArrowLeft,
  PackageCheck,
  Clock,
  FileText,
  CreditCard,
  ShoppingBag,
  Trash2,
  ShieldAlert,
} from 'lucide-react';

interface CustomerProfileProps {
  customer: CustomerView;
}

export function CustomerProfile({ customer }: CustomerProfileProps) {
  const router = useRouter();
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  const handleDelete = async () => {
    setDeleteError('');
    setIsDeleting(true);
    const result = await deleteCustomer(customer.id);
    setIsDeleting(false);
    if (result.error) {
      setDeleteError(result.error.message);
      return;
    }
    setShowDeleteConfirm(false);
    router.push('/customers');
    router.refresh();
  };

  return (
    <div className="space-y-6">
      {/* Top Navigation & Profile Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs">
        <div className="flex items-center gap-4">
          <Link
            href="/customers"
            className="p-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl transition-colors shrink-0"
            title="Back to Customers Directory"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div className="flex items-center gap-3">
            <div className="w-14 h-14 rounded-2xl bg-emerald-600 text-white font-black text-xl flex items-center justify-center shrink-0 shadow-md">
              {customer.name.substring(0, 2).toUpperCase()}
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                  {customer.name}
                </h1>
                <CustomerStatusBadge status={customer.status} />
              </div>
              <p className="text-xs font-semibold text-slate-500 mt-0.5">
                {customer.businessName ? customer.businessName : customer.customerType} • Registered:{' '}
                {customer.registrationDate}
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
          <Link
            href={`/customers/${customer.id}/edit`}
            className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5"
          >
            <Edit className="w-3.5 h-3.5" />
            <span>Edit Profile</span>
          </Link>
          <button
            onClick={() => setShowDeleteConfirm(true)}
            className="px-4 py-2 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Delete</span>
          </button>
        </div>
      </div>

      {/* Grid Layout: Left Details Column & Right Ledger Column */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column (1 Col): Overview & Contact */}
        <div className="space-y-6 lg:col-span-1">
          {/* Credit & Debt Box */}
          <CreditSummary
            creditLimit={customer.creditLimit}
            outstandingBalance={customer.outstandingBalance}
            customerName={customer.name}
          />

          {/* Contact Details Card */}
          <div className="bg-white rounded-2xl p-5 border border-slate-200/90 shadow-sm space-y-4">
            <h3 className="text-sm font-extrabold text-slate-900 border-b border-slate-100 pb-2 flex items-center gap-2">
              <User className="w-4 h-4 text-emerald-600" />
              Contact & Account Info
            </h3>

            <div className="space-y-3 text-xs">
              <div>
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">
                  Phone Number
                </span>
                <span className="font-extrabold text-slate-900 flex items-center gap-1.5 mt-0.5">
                  <Phone className="w-3.5 h-3.5 text-slate-400" />
                  {customer.phone}
                </span>
              </div>

              <div>
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">
                  Email Address
                </span>
                <span className="font-semibold text-slate-800 flex items-center gap-1.5 mt-0.5">
                  <Mail className="w-3.5 h-3.5 text-slate-400" />
                  {customer.email}
                </span>
              </div>

              <div>
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">
                  Shop / Address
                </span>
                <span className="font-medium text-slate-700 flex items-start gap-1.5 mt-0.5">
                  <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                  {customer.address}
                </span>
              </div>

              <div className="pt-2 border-t border-slate-100 grid grid-cols-2 gap-2">
                <div>
                  <span className="text-[10px] text-slate-400 font-bold uppercase block">
                    Total Purchases
                  </span>
                  <span className="font-extrabold text-slate-900">
                    {customer.totalPurchasesCount} Orders
                  </span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 font-bold uppercase block">
                    Preferred Pay
                  </span>
                  <span className="font-extrabold text-slate-900">
                    {customer.preferredPaymentMethod}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Frequently Purchased Commodities */}
          {customer.favoriteProducts && customer.favoriteProducts.length > 0 && (
            <div className="bg-white rounded-2xl p-5 border border-slate-200/90 shadow-sm space-y-3">
              <h3 className="text-sm font-extrabold text-slate-900 border-b border-slate-100 pb-2 flex items-center gap-2">
                <PackageCheck className="w-4 h-4 text-emerald-600" />
                Favorite Purchased Goods
              </h3>

              <div className="space-y-2">
                {customer.favoriteProducts.map((p, idx) => (
                  <div
                    key={idx}
                    className="p-2.5 bg-slate-50 rounded-xl border border-slate-100 flex items-center justify-between text-xs"
                  >
                    <div>
                      <span className="font-bold text-slate-900 block">{p.productName}</span>
                      <span className="text-[10px] text-slate-500">{p.unit}</span>
                    </div>
                    <span className="font-mono font-extrabold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md">
                      {p.totalBought} units
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Notes */}
          {customer.notes && (
            <div className="bg-amber-50/70 p-4 rounded-2xl border border-amber-200/90 space-y-1 text-xs">
              <span className="text-amber-900 font-extrabold flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5 text-amber-600" />
                Account Notes
              </span>
              <p className="text-amber-950 font-medium leading-relaxed">{customer.notes}</p>
            </div>
          )}
        </div>

        {/* Right Column (2 Cols): Ledger & Activity Timeline */}
        <div className="space-y-6 lg:col-span-2">
          {/* Purchase History & Debt Payment Component */}
          <CustomerPurchaseHistory
            customerId={customer.id}
            purchases={customer.purchasesHistory}
            payments={customer.paymentHistory}
            outstandingBalance={customer.outstandingBalance}
          />

          {/* Activity Timeline */}
          {customer.activityTimeline && customer.activityTimeline.length > 0 && (
            <div className="bg-white rounded-2xl p-5 border border-slate-200/90 shadow-sm space-y-4">
              <h3 className="text-sm font-extrabold text-slate-900 border-b border-slate-100 pb-3 flex items-center gap-2">
                <Clock className="w-4 h-4 text-emerald-600" />
                Activity & Audit History
              </h3>

              <div className="relative pl-6 space-y-4 before:content-[''] before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200">
                {customer.activityTimeline.map((act) => (
                  <div key={act.id} className="relative">
                    <span className="absolute -left-6 top-1.5 w-3 h-3 rounded-full bg-emerald-600 ring-4 ring-white" />
                    <div>
                      <span className="text-[10px] font-bold text-slate-400 block">
                        {act.date}
                      </span>
                      <h4 className="text-xs font-black text-slate-900 mt-0.5">{act.title}</h4>
                      <p className="text-xs text-slate-600 mt-0.5 font-medium">
                        {act.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Delete Customer Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4 animate-in fade-in zoom-in duration-150">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h4 className="text-sm font-black text-slate-900">Delete Customer Account</h4>
              <button
                onClick={() => setShowDeleteConfirm(false)}
                disabled={isDeleting}
                className="text-slate-400 hover:text-slate-700 font-bold text-sm disabled:opacity-50"
              >
                ✕
              </button>
            </div>

            <div className="bg-rose-50 p-3 rounded-xl border border-rose-200 text-xs space-y-1">
              <span className="text-rose-800 font-bold flex items-center gap-1.5">
                <ShieldAlert className="w-3.5 h-3.5 text-rose-600" />
                Soft-delete confirmation
              </span>
              <p className="text-rose-900 font-medium leading-relaxed">
                This will deactivate "{customer.name}" from the directory. Their sales history
                and ledger records are preserved.
              </p>
            </div>

            {deleteError && (
              <div className="p-3 bg-rose-50 rounded-xl border border-rose-200 text-xs text-rose-800 font-semibold">
                {deleteError}
              </div>
            )}

            <div className="pt-2 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowDeleteConfirm(false)}
                disabled={isDeleting}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDelete}
                disabled={isDeleting}
                className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-extrabold shadow-sm disabled:opacity-50"
              >
                {isDeleting ? 'Deleting Customer...' : 'Delete Customer'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
