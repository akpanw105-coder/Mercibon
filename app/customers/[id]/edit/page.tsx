'use client';

import React, { useEffect, useState, use } from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getCustomerDetail } from '@/lib/customers-actions';
import type { CustomerView } from '@/components/customers/customer-view';
import { CustomerForm } from '@/components/customers/customer-form';
import { DashboardShell } from '@/components/layout/DashboardShell';
import { ShieldAlert, RefreshCw, ArrowLeft } from 'lucide-react';

interface EditCustomerPageProps {
  params: Promise<{ id: string }>;
}

export default function EditCustomerPage({ params }: EditCustomerPageProps) {
  const resolvedParams = use(params);
  const [customer, setCustomer] = useState<CustomerView | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  const loadCustomer = async (customerId: string) => {
    setIsLoading(true);
    setLoadError('');
    const result = await getCustomerDetail(customerId);
    if (result.error) {
      if (result.error.code === 'NOT_FOUND') {
        notFound();
        return;
      }
      setLoadError(result.error.message);
      setIsLoading(false);
      return;
    }
    setCustomer(result.data);
    setIsLoading(false);
  };

  useEffect(() => {
    let mounted = true;
    (async () => {
      const result = await getCustomerDetail(resolvedParams.id);
      if (!mounted) {
        return;
      }
      if (result.error) {
        if (result.error.code === 'NOT_FOUND') {
          notFound();
          return;
        }
        setLoadError(result.error.message);
        setIsLoading(false);
        return;
      }
      setCustomer(result.data);
      setIsLoading(false);
    })();
    return () => {
      mounted = false;
    };
  }, [resolvedParams.id]);

  return (
    <DashboardShell pageTitle={`Edit Customer Account - ${customer?.name ?? 'Loading'}`}>
      <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto">
        {isLoading ? (
          <div className="bg-white rounded-2xl p-12 text-center border border-slate-200/80 space-y-3">
            <div className="w-14 h-14 bg-slate-100 rounded-2xl animate-pulse mx-auto" />
            <h3 className="text-sm font-black text-slate-800">Loading Customer Account...</h3>
          </div>
        ) : loadError ? (
          <div className="bg-white rounded-2xl p-12 text-center border border-slate-200/80 space-y-3">
            <ShieldAlert className="w-12 h-12 text-rose-300 mx-auto" />
            <h3 className="text-sm font-black text-slate-800">Could Not Load Customer</h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">{loadError}</p>
            <div className="flex items-center justify-center gap-2">
              <Link
                href="/customers"
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-bold transition-colors inline-flex items-center gap-1.5"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Back to Directory
              </Link>
              <button
                onClick={() => loadCustomer(resolvedParams.id)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-bold transition-colors inline-flex items-center gap-1.5"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Retry
              </button>
            </div>
          </div>
        ) : customer ? (
          <CustomerForm key={customer.id} initialData={customer} />
        ) : null}
      </div>
    </DashboardShell>
  );
}
