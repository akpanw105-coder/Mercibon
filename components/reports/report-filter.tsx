'use client';

import React from 'react';
import { DateRangePicker, DatePreset } from './date-range-picker';
import { Filter, RotateCcw, Search } from 'lucide-react';

export interface FilterState {
  searchQuery: string;
  category: string;
  paymentMethod: string;
  customerType: string;
  supplier: string;
  status: string;
  staff: string;
  datePreset: DatePreset;
}

interface ReportFilterProps {
  filters: FilterState;
  onFilterChange: (newFilters: Partial<FilterState>) => void;
  onReset: () => void;
  showCategory?: boolean;
  showPaymentMethod?: boolean;
  showCustomerType?: boolean;
  showSupplier?: boolean;
  showStatus?: boolean;
  showStaff?: boolean;
  categoriesList?: string[];
  suppliersList?: string[];
}

export function ReportFilter({
  filters,
  onFilterChange,
  onReset,
  showCategory = true,
  showPaymentMethod = true,
  showCustomerType = false,
  showSupplier = false,
  showStatus = false,
  showStaff = false,
  categoriesList = ['Grains & Tubers', 'Poultry & Eggs', 'Edible Oils', 'Spices & Seafood', 'Baking Supplies'],
  suppliersList = [
    'Dangote Sugar & Flour Mills Depot',
    'BUA Foods Plc Regional Depot',
    'Stallion Rice Nigeria Ltd',
    'Ikom Palm Oil Cooperative Association',
  ],
}: ReportFilterProps) {
  return (
    <div className="bg-white p-3.5 rounded-2xl border border-slate-200 shadow-xs space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        {/* Search input */}
        <div className="relative flex-1 min-w-[200px] max-w-sm">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search report items, invoices, products..."
            value={filters.searchQuery}
            onChange={(e) => onFilterChange({ searchQuery: e.target.value })}
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-xs font-medium text-slate-900 focus:outline-hidden focus:border-emerald-500 bg-slate-50/50"
          />
        </div>

        {/* Date Range Picker & Reset */}
        <div className="flex items-center gap-2">
          <DateRangePicker
            onPresetChange={(preset) => onFilterChange({ datePreset: preset })}
          />

          <button
            onClick={onReset}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 transition-colors"
            title="Reset All Filters"
          >
            <RotateCcw size={14} />
            <span className="hidden sm:inline">Reset Filters</span>
          </button>
        </div>
      </div>

      {/* Select Dropdowns Row */}
      <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100">
        <div className="flex items-center gap-1.5 text-xs font-bold text-slate-400 pr-1">
          <Filter size={13} />
          <span>Filters:</span>
        </div>

        {/* Category Filter */}
        {showCategory && (
          <select
            value={filters.category}
            onChange={(e) => onFilterChange({ category: e.target.value })}
            className="px-2.5 py-1.5 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 focus:outline-hidden focus:border-emerald-500"
          >
            <option value="All">All Categories</option>
            {categoriesList.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        )}

        {/* Payment Method Filter */}
        {showPaymentMethod && (
          <select
            value={filters.paymentMethod}
            onChange={(e) => onFilterChange({ paymentMethod: e.target.value })}
            className="px-2.5 py-1.5 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 focus:outline-hidden focus:border-emerald-500"
          >
            <option value="All">All Payment Methods</option>
            <option value="Cash">Cash</option>
            <option value="Bank Transfer">Bank Transfer</option>
            <option value="POS Card">POS Card</option>
            <option value="Store Credit">Store Credit</option>
          </select>
        )}

        {/* Customer Type Filter */}
        {showCustomerType && (
          <select
            value={filters.customerType}
            onChange={(e) => onFilterChange({ customerType: e.target.value })}
            className="px-2.5 py-1.5 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 focus:outline-hidden focus:border-emerald-500"
          >
            <option value="All">All Customer Types</option>
            <option value="Wholesale">Wholesale</option>
            <option value="Retail">Retail</option>
            <option value="Distributor">Distributor</option>
            <option value="Key Account">Key Account</option>
          </select>
        )}

        {/* Supplier Filter */}
        {showSupplier && (
          <select
            value={filters.supplier}
            onChange={(e) => onFilterChange({ supplier: e.target.value })}
            className="px-2.5 py-1.5 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 focus:outline-hidden focus:border-emerald-500 max-w-[200px]"
          >
            <option value="All">All Suppliers</option>
            {suppliersList.map((sup) => (
              <option key={sup} value={sup}>
                {sup}
              </option>
            ))}
          </select>
        )}

        {/* Status Filter */}
        {showStatus && (
          <select
            value={filters.status}
            onChange={(e) => onFilterChange({ status: e.target.value })}
            className="px-2.5 py-1.5 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 focus:outline-hidden focus:border-emerald-500"
          >
            <option value="All">All Statuses</option>
            <option value="Completed">Completed / Paid</option>
            <option value="Pending">Pending</option>
            <option value="Partial">Partial</option>
            <option value="In Stock">In Stock</option>
            <option value="Low Stock">Low Stock</option>
            <option value="Out of Stock">Out of Stock</option>
          </select>
        )}

        {/* Staff Filter */}
        {showStaff && (
          <select
            value={filters.staff}
            onChange={(e) => onFilterChange({ staff: e.target.value })}
            className="px-2.5 py-1.5 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 focus:outline-hidden focus:border-emerald-500"
          >
            <option value="All">All Cashiers / Staff</option>
            <option value="Grace Etim">Grace Etim</option>
            <option value="Mercy Edet John">Mercy Edet John</option>
            <option value="Manager Account">Manager Account</option>
          </select>
        )}
      </div>
    </div>
  );
}
