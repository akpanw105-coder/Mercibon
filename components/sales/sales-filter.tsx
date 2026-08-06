'use client';

import React from 'react';
import { Search, RotateCcw } from 'lucide-react';
import {
  PAYMENT_METHOD_OPTIONS,
  SALE_STATUS_OPTIONS,
  SALES_SORT_OPTIONS,
  toPaymentMethodLabel,
  toSaleStatusLabel,
  type SalesSortOption,
} from '@/lib/sales-view';

const SORT_LABELS: Record<SalesSortOption, string> = {
  recent: 'Newest First',
  'amount-desc': 'Amount (High to Low)',
  'customer-asc': 'Customer (A–Z)',
  'invoice-asc': 'Invoice (A–Z)',
};

interface SalesFilterProps {
  searchTerm: string;
  onSearchChange: (value: string) => void;
  paymentMethod: string;
  onPaymentMethodChange: (value: string) => void;
  status: string;
  onStatusChange: (value: string) => void;
  sortBy: string;
  onSortChange: (value: string) => void;
  onReset: () => void;
}

export function SalesFilter({
  searchTerm,
  onSearchChange,
  paymentMethod,
  onPaymentMethodChange,
  status,
  onStatusChange,
  sortBy,
  onSortChange,
  onReset,
}: SalesFilterProps) {
  return (
    <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-sm space-y-3">
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        {/* Search Field */}
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search Sales by Invoice #, Customer Name, Item, or Cashier..."
            className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200/90 rounded-xl text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white transition-all"
          />
        </div>

        {/* Filters Group */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Payment Method Dropdown */}
          <select
            value={paymentMethod}
            onChange={(e) => onPaymentMethodChange(e.target.value)}
            className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500"
          >
            <option value="">All Payment Methods</option>
            {PAYMENT_METHOD_OPTIONS.map((method) => (
              <option key={method} value={method}>
                {toPaymentMethodLabel(method)}
              </option>
            ))}
          </select>

          {/* Status Dropdown */}
          <select
            value={status}
            onChange={(e) => onStatusChange(e.target.value)}
            className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500"
          >
            <option value="">All Sale Statuses</option>
            {SALE_STATUS_OPTIONS.map((option) => (
              <option key={option} value={option}>
                {toSaleStatusLabel(option)}
              </option>
            ))}
          </select>

          {/* Sort By */}
          <select
            value={sortBy}
            onChange={(e) => onSortChange(e.target.value)}
            className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500"
          >
            {SALES_SORT_OPTIONS.map((option) => (
              <option key={option} value={option}>
                {SORT_LABELS[option]}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={onReset}
            className="p-2 text-slate-500 hover:text-slate-800 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl text-xs font-semibold transition-colors"
            title="Reset Filters"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
