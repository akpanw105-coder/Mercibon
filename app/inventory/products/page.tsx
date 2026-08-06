'use client';

import React, { useState, useMemo, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { DashboardShell } from '@/components/layout/DashboardShell';
import { PageContainer } from '@/components/layout/PageContainer';
import { InventoryHeader } from '@/components/inventory/inventory-header';
import { InventoryFilters } from '@/components/inventory/inventory-filters';
import { ProductTable } from '@/components/inventory/product-table';
import { ProductCard } from '@/components/inventory/product-card';
import { getProductList, getCategoryList } from '@/lib/inventory-actions';
import type { ProductView } from '@/components/inventory/product-view';
import { ChevronLeft, ChevronRight, Loader2 } from 'lucide-react';

const PAGE_SIZE = 20;

function ProductDirectoryContent() {
  const searchParams = useSearchParams();
  const initialCategory = searchParams.get('category') || '';

  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [selectedStatus, setSelectedStatus] = useState('');
  const [sortBy, setSortBy] = useState('name-asc');
  const [viewMode, setViewMode] = useState<'table' | 'grid'>('table');

  const [products, setProducts] = useState<ProductView[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [categories, setCategories] = useState<{ id: string; name: string }[]>([]);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(searchTerm), 300);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  useEffect(() => {
    getCategoryList()
      .then((result) => {
        if (!result.error) {
          setCategories(result.data.map((cat) => ({ id: cat.id, name: cat.name })));
        }
      })
      .catch(() => undefined);
  }, []);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError('');

    getProductList({
      page,
      pageSize: PAGE_SIZE,
      search: debouncedSearch || undefined,
      category: selectedCategory || undefined,
      status: selectedStatus || undefined,
      sortBy,
    })
      .then((result) => {
        if (cancelled) return;
        if (result.error) {
          setError(result.error.message);
          setProducts([]);
          setTotal(0);
        } else {
          setProducts(result.data.items);
          setTotal(result.data.totalItems);
          setPage(result.data.page);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setError('Failed to load products.');
          setProducts([]);
          setTotal(0);
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [debouncedSearch, selectedCategory, selectedStatus, sortBy, page]);

  const totalPages = useMemo(() => Math.max(1, Math.ceil(total / PAGE_SIZE)), [total]);

  const handleResetFilters = () => {
    setSearchTerm('');
    setDebouncedSearch('');
    setSelectedCategory('');
    setSelectedStatus('');
    setSortBy('name-asc');
    setPage(1);
  };

  return (
    <div className="space-y-6">
      <InventoryHeader
        title="Product Catalog Directory"
        description="Complete register of Mercibon trade items with multi-unit prices, cost prices, and stock status."
      />

      {/* Search and Filters */}
      <InventoryFilters
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        selectedCategory={selectedCategory}
        onCategoryChange={(value) => {
          setSelectedCategory(value);
          setPage(1);
        }}
        selectedStatus={selectedStatus}
        onStatusChange={(value) => {
          setSelectedStatus(value);
          setPage(1);
        }}
        sortBy={sortBy}
        onSortChange={(value) => {
          setSortBy(value);
          setPage(1);
        }}
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        onReset={handleResetFilters}
        categories={categories}
      />

      {/* Result Count Banner */}
      <div className="flex items-center justify-between text-xs text-slate-500 px-1">
        <span>
          {loading ? (
            'Loading products...'
          ) : (
            <>
              Showing <strong className="text-slate-900">{products.length}</strong> of{' '}
              <strong className="text-slate-900">{total}</strong> products
            </>
          )}
        </span>
        {selectedCategory && (
          <span className="font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
            Category: {selectedCategory}
          </span>
        )}
      </div>

      {/* Error Banner */}
      {error && (
        <div className="bg-rose-50 border border-rose-200 text-rose-800 rounded-2xl px-4 py-3 text-xs font-bold">
          {error}
        </div>
      )}

      {/* Main Display: Table or Grid */}
      {!error && products.length === 0 && !loading ? (
        <div className="bg-white rounded-2xl p-8 border border-slate-200/80 text-center space-y-3">
          <p className="text-sm font-bold text-slate-800">No matching products found</p>
          <p className="text-xs text-slate-500">
            Try clearing your search keyword or relaxing category filters.
          </p>
          <button
            type="button"
            onClick={handleResetFilters}
            className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-bold"
          >
            Clear Filters
          </button>
        </div>
      ) : loading ? (
        <div className="bg-white rounded-2xl p-10 border border-slate-200/80 text-center">
          <Loader2 className="w-6 h-6 text-emerald-600 animate-spin mx-auto" />
          <p className="text-xs text-slate-500 font-bold mt-3">Loading product catalog...</p>
        </div>
      ) : viewMode === 'table' ? (
        <ProductTable products={products} />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}

      {/* Pagination */}
      {!error && total > PAGE_SIZE && (
        <div className="flex items-center justify-between bg-white rounded-2xl px-4 py-3 border border-slate-200/80 shadow-sm text-xs">
          <span className="text-slate-500 font-semibold">
            Page {page} of {totalPages}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="p-2 bg-slate-100 hover:bg-slate-200 disabled:opacity-40 disabled:cursor-not-allowed text-slate-700 rounded-xl transition-colors"
              title="Previous page"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="p-2 bg-slate-100 hover:bg-slate-200 disabled:opacity-40 disabled:cursor-not-allowed text-slate-700 rounded-xl transition-colors"
              title="Next page"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default function ProductDirectoryPage() {
  return (
    <DashboardShell pageTitle="Product Catalog Directory">
      <PageContainer
        title="Product & Commodity Catalog"
        description="Browse, search, and manage products across all trade categories"
      >
        <Suspense fallback={<div className="p-4 text-xs text-slate-500 font-bold">Loading product directory...</div>}>
          <ProductDirectoryContent />
        </Suspense>
      </PageContainer>
    </DashboardShell>
  );
}
