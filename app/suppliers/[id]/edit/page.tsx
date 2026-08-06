'use client';

import React, { useEffect, useState, use } from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getSupplierDetail } from '@/lib/suppliers-actions';
import type { SupplierView } from '@/lib/suppliers-view';
import { SupplierForm } from '@/components/suppliers/supplier-form';
import { DashboardShell } from '@/components/layout/DashboardShell';
import { ShieldAlert, RefreshCw, ArrowLeft } from 'lucide-react';

interface EditSupplierPageProps {
  params: Promise<{ id: string }>;
}

export default function EditSupplierPage({ params }: EditSupplierPageProps) {
  const resolvedParams = use(params);
  const [supplier, setSupplier] = useState<SupplierView | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  const loadSupplier = async (supplierId: string) => {
    setIsLoading(true);
    setLoadError('');
    const result = await getSupplierDetail(supplierId);
    if (result.error) {
      if (result.error.code === 'NOT_FOUND') {
        notFound();
        return;
      }
      setLoadError(result.error.message);
      setIsLoading(false);
      return;
    }
    setSupplier(result.data);
    setIsLoading(false);
  };

  useEffect(() => {
    let mounted = true;
    (async () => {
      const result = await getSupplierDetail(resolvedParams.id);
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
      setSupplier(result.data);
      setIsLoading(false);
    })();
    return () => {
      mounted = false;
    };
  }, [resolvedParams.id]);

  return (
    <DashboardShell pageTitle={`Edit Supplier - ${supplier?.companyName ?? 'Loading'}`}>
      <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto">
        {isLoading ? (
          <div className="bg-white rounded-2xl p-12 text-center border border-slate-200/80 space-y-3">
            <div className="w-14 h-14 bg-slate-100 rounded-2xl animate-pulse mx-auto" />
            <h3 className="text-sm font-black text-slate-800">Loading Supplier Account...</h3>
          </div>
        ) : loadError ? (
          <div className="bg-white rounded-2xl p-12 text-center border border-slate-200/80 space-y-3">
            <ShieldAlert className="w-12 h-12 text-rose-300 mx-auto" />
            <h3 className="text-sm font-black text-slate-800">Could Not Load Supplier</h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">{loadError}</p>
            <div className="flex items-center justify-center gap-2">
              <Link
                href="/suppliers"
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-bold transition-colors inline-flex items-center gap-1.5"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Back to Directory
              </Link>
              <button
                onClick={() => loadSupplier(resolvedParams.id)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-bold transition-colors inline-flex items-center gap-1.5"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Retry
              </button>
            </div>
          </div>
        ) : supplier ? (
          <SupplierForm key={supplier.id} initialData={supplier} />
        ) : null}
      </div>
    </DashboardShell>
  );
}
