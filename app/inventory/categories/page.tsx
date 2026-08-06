'use client';

import React, { useEffect, useState } from 'react';
import { DashboardShell } from '@/components/layout/DashboardShell';
import { PageContainer } from '@/components/layout/PageContainer';
import { InventoryHeader } from '@/components/inventory/inventory-header';
import { CategoryCard, type CategoryCardView } from '@/components/inventory/category-card';
import {
  getCategoryList,
  createCategory,
  updateCategory,
  deleteCategory,
  type CategoryFormInput,
} from '@/lib/inventory-actions';
import type { CategoryStatsRow } from '@/lib/repositories';
import { Layers, Plus, Search, X, Loader2 } from 'lucide-react';

function deriveCategoryCode(name: string): string {
  const firstWord = name.replace(/[^a-zA-Z0-9 ]/g, '').split(/\s+/)[0] || 'CAT';
  return firstWord.slice(0, 3).toUpperCase() || 'CAT';
}

function toCategoryCardView(category: CategoryStatsRow): CategoryCardView {
  return {
    id: category.id,
    name: category.name,
    code: deriveCategoryCode(category.name),
    description: category.description,
    productCount: category.productCount,
    totalStockQuantity: category.totalStockQuantity.toLocaleString(),
    totalInventoryValue: category.totalInventoryValue,
  };
}

interface CategoryModalState {
  mode: 'create' | 'edit';
  category: CategoryStatsRow | null;
}

export default function CategoriesPage() {
  const [categories, setCategories] = useState<CategoryStatsRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [modal, setModal] = useState<CategoryModalState | null>(null);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');

  const loadCategories = () => {
    setLoading(true);
    setError('');
    getCategoryList()
      .then((result) => {
        if (result.error) {
          setError(result.error.message);
          setCategories([]);
        } else {
          setCategories(result.data);
        }
      })
      .catch(() => {
        setError('Failed to load categories.');
        setCategories([]);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadCategories();
  }, []);

  const filtered = categories
    .filter((cat) => {
      if (!searchTerm.trim()) return true;
      const term = searchTerm.toLowerCase();
      return (
        cat.name.toLowerCase().includes(term) ||
        (cat.description ?? '').toLowerCase().includes(term)
      );
    })
    .sort((a, b) => a.name.localeCompare(b.name));

  const totalCategoryValuation = categories.reduce((acc, cat) => acc + cat.totalInventoryValue, 0);

  const handleOpenCreate = () => {
    setFormError('');
    setModal({ mode: 'create', category: null });
  };

  const handleOpenEdit = (view: CategoryCardView) => {
    const category = categories.find((cat) => cat.id === view.id) ?? null;
    setFormError('');
    setModal({ mode: 'edit', category });
  };

  const handleSubmitCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!modal) return;

    const form = e.currentTarget as HTMLFormElement;
    const formData = new FormData(form);
    const name = String(formData.get('name') ?? '').trim();
    const description = String(formData.get('description') ?? '').trim();
    const isActive = formData.get('isActive') === 'on';

    const input: CategoryFormInput = { name, description, isActive };

    setSaving(true);
    setFormError('');
    const result =
      modal.mode === 'edit' && modal.category
        ? await updateCategory(modal.category.id, input)
        : await createCategory(input);
    setSaving(false);

    if (result.error) {
      setFormError(result.error.message);
      return;
    }

    setModal(null);
    loadCategories();
  };

  const handleDeleteCategory = async (view: CategoryCardView) => {
    const confirmed = window.confirm(
      `Delete category "${view.name}"? Existing products keep their category but it will no longer be selectable.`,
    );
    if (!confirmed) return;

    const result = await deleteCategory(view.id);
    if (result.error) {
      setError(result.error.message);
      return;
    }
    loadCategories();
  };

  const handleResetSearch = () => setSearchTerm('');

  return (
    <DashboardShell pageTitle="Product Trade Categories">
      <PageContainer
        title="Product Trade Categories"
        description="Organize Mercibon staple food products by wholesale commodity groupings"
      >
        <div className="space-y-6">
          <InventoryHeader
            title="Trade Commodity Categories"
            description="Manage staple categories (Eggs, Garri, Rice, Beans, Crayfish, Palm Oil, Groundnut Oil, Provisions) and monitor category stock value."
            actionButtons={
              <button
                type="button"
                onClick={handleOpenCreate}
                className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-colors flex items-center gap-1.5"
              >
                <Plus className="w-4 h-4" />
                <span>Create Category</span>
              </button>
            }
          />

          {/* Category Metric Overview Banner */}
          <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/80 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-emerald-50 rounded-2xl border border-emerald-200/80">
                <Layers className="w-6 h-6 text-emerald-700" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-slate-900 tracking-tight">
                  {categories.length} Active Commodity Categories
                </h2>
                <p className="text-xs text-slate-500">
                  Total inventory value across all trade categories:
                </p>
              </div>
            </div>

            <div className="text-left sm:text-right">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                Total Valuation
              </span>
              <span className="text-2xl font-black text-emerald-800">
                ₦{totalCategoryValuation.toLocaleString()}
              </span>
            </div>
          </div>

          {/* Search Bar */}
          <div className="relative max-w-sm">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search categories by name or description..."
              className="w-full pl-9 pr-9 py-2 bg-white border border-slate-200/90 rounded-xl text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all"
            />
            {searchTerm && (
              <button
                type="button"
                onClick={handleResetSearch}
                className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700"
                title="Clear search"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Error Banner */}
          {error && (
            <div className="bg-rose-50 border border-rose-200 text-rose-800 rounded-2xl px-4 py-3 text-xs font-bold">
              {error}
            </div>
          )}

          {/* Categories Grid */}
          {loading ? (
            <div className="bg-white rounded-2xl p-10 border border-slate-200/80 text-center">
              <Loader2 className="w-6 h-6 text-emerald-600 animate-spin mx-auto" />
              <p className="text-xs text-slate-500 font-bold mt-3">Loading categories...</p>
            </div>
          ) : filtered.length === 0 ? (
            <div className="bg-white rounded-2xl p-8 border border-slate-200/80 text-center space-y-3">
              <p className="text-sm font-bold text-slate-800">No categories found</p>
              <p className="text-xs text-slate-500">
                {searchTerm
                  ? 'No category matches your search.'
                  : 'Create your first category to start organizing products.'}
              </p>
              {searchTerm && (
                <button
                  type="button"
                  onClick={handleResetSearch}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-bold"
                >
                  Clear Search
                </button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {filtered.map((category) => (
                <CategoryCard
                  key={category.id}
                  category={toCategoryCardView(category)}
                  onEdit={handleOpenEdit}
                  onDelete={handleDeleteCategory}
                />
              ))}
            </div>
          )}
        </div>

        {/* Create / Edit Category Modal */}
        {modal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
            <div className="bg-white rounded-2xl w-full max-w-md border border-slate-200/80 shadow-xl">
              <form onSubmit={handleSubmitCategory}>
                <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
                  <div>
                    <h3 className="text-sm font-black text-slate-900 tracking-tight">
                      {modal.mode === 'edit' ? 'Edit Category' : 'Create Category'}
                    </h3>
                    <p className="text-[11px] text-slate-500">
                      {modal.mode === 'edit'
                        ? 'Update the category details below.'
                        : 'Add a new commodity category to the catalog.'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setModal(null)}
                    className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg"
                    title="Close"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="px-5 py-4 space-y-4">
                  {formError && (
                    <div className="bg-rose-50 border border-rose-200 text-rose-800 rounded-xl px-4 py-3 text-xs font-bold">
                      {formError}
                    </div>
                  )}

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Category Name <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      name="name"
                      required
                      defaultValue={modal.category?.name ?? ''}
                      placeholder="e.g., Tomato Paste & Canned Goods"
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Description
                    </label>
                    <textarea
                      name="description"
                      rows={3}
                      defaultValue={modal.category?.description ?? ''}
                      placeholder="What products belong to this category?"
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white"
                    />
                  </div>

                  <label className="flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      name="isActive"
                      defaultChecked={modal.category ? modal.category.is_active : true}
                      className="w-4 h-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                    />
                    Active category
                  </label>
                </div>

                <div className="flex items-center justify-between border-t border-slate-100 px-5 py-4">
                  <button
                    type="button"
                    onClick={() => setModal(null)}
                    className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-all shadow-md disabled:opacity-60 disabled:cursor-not-allowed"
                  >
                    {saving
                      ? 'Saving...'
                      : modal.mode === 'edit'
                      ? 'Save Changes'
                      : 'Create Category'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </PageContainer>
    </DashboardShell>
  );
}
