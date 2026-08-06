'use client';

import React, { useState } from 'react';
import { Search, X } from 'lucide-react';

export function SearchInput() {
  const [query, setQuery] = useState('');
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <div className="relative flex items-center">
      {/* Mobile search toggle button */}
      {!isExpanded && (
        <button
          onClick={() => setIsExpanded(true)}
          className="sm:hidden p-1.5 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-xl transition-colors"
          aria-label="Open search"
        >
          <Search className="w-4.5 h-4.5" />
        </button>
      )}

      {/* Input container - visible on sm+, or full overlay when expanded on mobile */}
      <div
        className={`${
          isExpanded
            ? 'fixed inset-x-2 top-2 z-50 bg-white p-2 rounded-2xl shadow-2xl border border-slate-200 flex items-center gap-2 animate-in fade-in zoom-in-95 duration-150'
            : 'hidden sm:block relative w-40 md:w-64 lg:w-80'
        }`}
      >
        <div className="relative w-full flex items-center">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
            <Search className="h-4 w-4" />
          </div>
          <input
            id="top-search-input"
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search products, debtors, receipts..."
            autoFocus={isExpanded}
            className="block w-full pl-9 pr-8 sm:pr-12 py-1.5 text-xs sm:text-sm bg-slate-100/80 border border-slate-200/80 rounded-xl text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white focus:border-transparent transition-all"
          />
          {query ? (
            <button
              onClick={() => setQuery('')}
              className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 focus:outline-none"
              aria-label="Clear search"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          ) : (
            <div className="absolute inset-y-0 right-0 pr-2.5 flex items-center pointer-events-none">
              <kbd className="hidden md:inline-block px-1.5 py-0.5 text-[10px] font-semibold text-slate-400 bg-slate-200/60 rounded border border-slate-300/60">
                /
              </kbd>
            </div>
          )}
        </div>

        {isExpanded && (
          <button
            onClick={() => setIsExpanded(false)}
            className="sm:hidden p-2 text-slate-600 hover:text-slate-900 font-bold text-xs shrink-0"
          >
            Close
          </button>
        )}
      </div>
    </div>
  );
}
