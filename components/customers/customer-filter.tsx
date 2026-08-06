'use client';

import React from 'react';
import { Search, Filter, RotateCcw, LayoutGrid, List } from 'lucide-react';

interface CustomerFilterProps {
  searchTerm: string;
  onSearchChange: (val: string) => void;
  customerType: string;
  onCustomerTypeChange: (val: string) => void;
  status: string;
  onStatusChange: (val: string) => void;
  sortBy: string;
  onSortChange: (val: string) => void;
  viewMode: 'grid' | 'table';
  onViewModeChange: (mode: 'grid' | 'table') => void;
  onReset: () => void;
}

export function CustomerFilter({
  searchTerm,
  onSearchChange,
  customerType,
  onCustomerTypeChange,
  status,
  onStatusChange,
  sortBy,
  onSortChange,
  viewMode,
  onViewModeChange,
  onReset,
}: CustomerFilterProps) {
  return (
    <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-sm space-y-3">
      <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
        {/* Search Field */}
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search Customers by Name, Business, Phone, or Email..."
            className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200/90 rounded-xl text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white transition-all shadow-xs"
          />
        </div>

        {/* Filters & View Controls */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Customer Type Dropdown */}
          <select
            value={customerType}
            onChange={(e) => onCustomerTypeChange(e.target.value)}
            className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500"
          >
            <option value="">All Customer Types</option>
            <option value="Walk-in Customer">Walk-in Customer</option>
            <option value="Retail Customer">Retail Customer</option>
            <option value="Wholesale Customer">Wholesale Customer</option>
            <option value="Credit Customer">Credit Customer</option>
          </select>

          {/* Status Dropdown */}
          <select
            value={status}
            onChange={(e) => onStatusChange(e.target.value)}
            className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500"
          >
            <option value="">All Account Statuses</option>
            <option value="Active">Active</option>
            <option value="Credit Flagged">Credit Flagged</option>
            <option value="Overdue Debt">Overdue Debt</option>
            <option value="Inactive">Inactive</option>
          </select>

          {/* Sort Dropdown */}
          <select
            value={sortBy}
            onChange={(e) => onSortChange(e.target.value)}
            className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500"
          >
            <option value="name-asc">Name (A-Z)</option>
            <option value="spent-desc">Highest Total Spent</option>
            <option value="debt-desc">Highest Debt Balance</option>
            <option value="recent">Recent Activity</option>
          </select>

          {/* Reset Filters */}
          <button
            type="button"
            onClick={onReset}
            className="p-2 text-slate-500 hover:text-slate-800 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl text-xs font-semibold transition-colors"
            title="Reset Filters"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>

          {/* View Mode Toggle Switch */}
          <div className="flex items-center bg-slate-100 p-0.5 rounded-xl border border-slate-200/80 ml-1">
            <button
              type="button"
              onClick={() => onViewModeChange('grid')}
              className={`p-1.5 rounded-lg transition-all ${
                viewMode === 'grid'
                  ? 'bg-white text-emerald-700 shadow-2xs font-bold'
                  : 'text-slate-400 hover:text-slate-700'
              }`}
              title="Grid View"
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onViewModeChange('table')}
              className={`p-1.5 rounded-lg transition-all ${
                viewMode === 'table'
                  ? 'bg-white text-emerald-700 shadow-2xs font-bold'
                  : 'text-slate-400 hover:text-slate-700'
              }`}
              title="Table View"
            >
              <List className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
