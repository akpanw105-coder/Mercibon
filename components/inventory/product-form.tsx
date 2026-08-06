'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Plus, Trash2, Save, Layers } from 'lucide-react';
import {
  createProduct,
  updateProduct,
  getCategoryList,
  type ProductFormInput,
} from '@/lib/inventory-actions';

export interface ProductFormSellingUnitInput {
  readonly unit_name: string;
  readonly conversion_factor: number;
  readonly selling_price: number;
  readonly is_default_selling_unit: boolean;
}

export interface ProductFormInitialData {
  readonly id: string;
  readonly name: string;
  readonly code: string;
  readonly categoryId: string;
  readonly brand: string;
  readonly description: string;
  readonly baseUnit: string;
  readonly costPrice: number;
  readonly sellingPrice: number;
  readonly openingQuantity: number;
  readonly reorderLevel: number;
  readonly supplier: string;
  readonly notes: string;
  readonly sellingUnits: ProductFormSellingUnitInput[];
}

interface ProductFormProps {
  initialData?: ProductFormInitialData;
  isEdit?: boolean;
}

interface SellingUnitDraft {
  unitName: string;
  conversionFactor: number;
  sellingPrice: number;
  isBaseUnit: boolean;
}

const DEFAULT_SELLING_UNITS: SellingUnitDraft[] = [
  { unitName: '50kg Bag', conversionFactor: 1, sellingPrice: 65000, isBaseUnit: true },
  { unitName: 'Paint Bucket (4L)', conversionFactor: 0.0833, sellingPrice: 6000, isBaseUnit: false },
  { unitName: 'Mudu', conversionFactor: 0.0416, sellingPrice: 3200, isBaseUnit: false },
  { unitName: 'Derica Cup', conversionFactor: 0.0104, sellingPrice: 850, isBaseUnit: false },
];

function toSellingUnitDraft(unit: ProductFormSellingUnitInput): SellingUnitDraft {
  return {
    unitName: unit.unit_name,
    conversionFactor: unit.conversion_factor,
    sellingPrice: unit.selling_price,
    isBaseUnit: unit.is_default_selling_unit,
  };
}

export function ProductForm({ initialData, isEdit = false }: ProductFormProps) {
  const router = useRouter();

  const [categories, setCategories] = useState<{ id: string; name: string }[]>([]);
  const [formData, setFormData] = useState({
    name: initialData?.name || '',
    sku: initialData?.code || '',
    categoryId: initialData?.categoryId || '',
    brand: initialData?.brand || '',
    description: initialData?.description || '',
    baseUnit: initialData?.baseUnit || '50kg Bag',
    buyingPrice: initialData ? String(initialData.costPrice) : '',
    sellingPrice: initialData ? String(initialData.sellingPrice) : '',
    reorderLevel: initialData?.reorderLevel || 15,
    availableQuantity: initialData?.openingQuantity || 0,
    supplier: initialData?.supplier || 'Calabar Agro Cooperative',
    notes: initialData?.notes || '',
  });

  const [sellingUnits, setSellingUnits] = useState<SellingUnitDraft[]>(
    initialData?.sellingUnits?.length
      ? initialData.sellingUnits.map(toSellingUnitDraft)
      : DEFAULT_SELLING_UNITS,
  );

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [categoryError, setCategoryError] = useState('');
  const [unitError, setUnitError] = useState('');

  useEffect(() => {
    let cancelled = false;
    getCategoryList()
      .then((result) => {
        if (cancelled) return;
        if (result.error) {
          setCategoryError(result.error.message);
          return;
        }
        setCategories(
          result.data.map((cat) => ({ id: cat.id, name: cat.name })),
        );
        if (!initialData) {
          setFormData((current) =>
            current.categoryId || result.data.length === 0
              ? current
              : { ...current, categoryId: result.data[0].id },
          );
        }
      })
      .catch(() => {
        if (!cancelled) setCategoryError('Failed to load categories.');
      });
    return () => {
      cancelled = true;
    };
  }, [initialData]);

  const handleAddSellingUnit = () => {
    setSellingUnits([
      ...sellingUnits,
      { unitName: 'New Retail Unit', conversionFactor: 0.1, sellingPrice: 0, isBaseUnit: false },
    ]);
  };

  const handleRemoveSellingUnit = (index: number) => {
    if (sellingUnits[index].isBaseUnit) {
      setUnitError('Cannot remove the Base Unit definition.');
      return;
    }
    setUnitError('');
    setSellingUnits(sellingUnits.filter((_, i) => i !== index));
  };

  const updateSellingUnit = (index: number, patch: Partial<SellingUnitDraft>) => {
    setUnitError('');
    setSellingUnits(sellingUnits.map((unit, i) => (i === index ? { ...unit, ...patch } : unit)));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError('');
    setSubmitting(true);

    const payload: ProductFormInput = {
      name: formData.name,
      code: formData.sku,
      categoryId: formData.categoryId,
      brand: formData.brand,
      description: formData.description,
      baseUnit: formData.baseUnit,
      costPrice: parseFloat(formData.buyingPrice) || 0,
      sellingPrice: parseFloat(formData.sellingPrice) || 0,
      openingQuantity: Number(formData.availableQuantity) || 0,
      reorderLevel: Number(formData.reorderLevel) || 0,
      supplier: formData.supplier,
      notes: formData.notes,
      sellingUnits: sellingUnits.map((unit) => ({
        unit_name: unit.unitName,
        conversion_factor: unit.conversionFactor,
        selling_price: unit.sellingPrice,
        is_default_selling_unit: unit.isBaseUnit,
      })),
    };

    const result = isEdit && initialData
      ? await updateProduct(initialData.id, payload)
      : await createProduct(payload);

    setSubmitting(false);

    if (result.error) {
      setSubmitError(result.error.message);
      return;
    }

    if (isEdit && initialData) {
      router.push(`/inventory/products/${initialData.id}`);
    } else {
      router.push('/inventory/products');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-4xl mx-auto">
      {submitError && (
        <div className="bg-rose-50 border border-rose-200 text-rose-800 rounded-xl px-4 py-3 text-xs font-bold">
          {submitError}
        </div>
      )}
      {categoryError && (
        <div className="bg-amber-50 border border-amber-200 text-amber-800 rounded-xl px-4 py-3 text-xs font-bold">
          {categoryError} You can still continue after adding a category.
        </div>
      )}

      <div className="bg-white rounded-2xl p-5 sm:p-6 border border-slate-200/80 shadow-sm space-y-6">
        <div className="border-b border-slate-100 pb-4 flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-slate-900 tracking-tight">
              {isEdit ? 'Edit Product Catalog Details' : 'Register New Commodity Product'}
            </h2>
            <p className="text-xs text-slate-500">
              Set up base units, wholesale cost, and retail trade unit breakdown
            </p>
          </div>
          <span className="text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full">
            Mercibon Catalog Standard
          </span>
        </div>

        {/* Basic Info Section */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Product Name <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="e.g., Caprice Foreign Parboiled Rice (50kg)"
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              SKU Code / Identifier
            </label>
            <input
              type="text"
              value={formData.sku}
              onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
              placeholder="e.g., RIC-CAP-050"
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 font-mono focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Category <span className="text-rose-500">*</span>
            </label>
            <select
              required
              value={formData.categoryId}
              onChange={(e) => setFormData({ ...formData, categoryId: e.target.value })}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white"
            >
              {!formData.categoryId && <option value="">Select a category...</option>}
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Brand / Origin
            </label>
            <input
              type="text"
              value={formData.brand}
              onChange={(e) => setFormData({ ...formData, brand: e.target.value })}
              placeholder="e.g., Caprice Premium / Akamkpa Farm"
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Description & Specifications
            </label>
            <textarea
              rows={2}
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Provide quality grade, stone check status, packaging details..."
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white"
            />
          </div>
        </div>

        {/* Pricing & Stock Section */}
        <div className="pt-4 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Base Unit Packaging <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              value={formData.baseUnit}
              onChange={(e) => setFormData({ ...formData, baseUnit: e.target.value })}
              placeholder="e.g., 50kg Bag, Crate, 25L Jerrycan"
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Wholesale Buying Price (₦) <span className="text-rose-500">*</span>
            </label>
            <input
              type="number"
              required
              min={0}
              step="any"
              value={formData.buyingPrice}
              onChange={(e) => setFormData({ ...formData, buyingPrice: e.target.value })}
              placeholder="e.g., 58000"
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 font-bold focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Base Unit Selling Price (₦) <span className="text-rose-500">*</span>
            </label>
            <input
              type="number"
              required
              min={1}
              step="any"
              value={formData.sellingPrice}
              onChange={(e) => setFormData({ ...formData, sellingPrice: e.target.value })}
              placeholder="e.g., 65000"
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 font-bold text-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Current Depot Stock (Base Units)
            </label>
            <input
              type="number"
              min={0}
              disabled={isEdit}
              value={formData.availableQuantity}
              onChange={(e) => setFormData({ ...formData, availableQuantity: parseInt(e.target.value) || 0 })}
              placeholder="e.g., 40"
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 font-bold focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white disabled:opacity-50"
            />
            {isEdit && (
              <p className="text-[10px] text-slate-400 mt-1">
                Stock is adjusted via stock intake, not here.
              </p>
            )}
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Reorder Alert Level
            </label>
            <input
              type="number"
              min={0}
              value={formData.reorderLevel}
              onChange={(e) => setFormData({ ...formData, reorderLevel: parseInt(e.target.value) || 0 })}
              placeholder="e.g., 15"
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 font-bold focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Primary Supplier
            </label>
            <input
              type="text"
              value={formData.supplier}
              onChange={(e) => setFormData({ ...formData, supplier: e.target.value })}
              placeholder="e.g., Ogoja Grain Wholesale Depot"
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white"
            />
          </div>
        </div>

        {/* Nigerian Multi-Unit Trade Pricing Configurator */}
        <div className="pt-4 border-t border-slate-100 space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                <Layers className="w-4 h-4 text-emerald-600" />
                <span>Multi-Unit Retail Selling Breakdown (Nigerian Market Units)</span>
              </h3>
              <p className="text-[11px] text-slate-500">
                Configure prices for smaller retail measures (e.g. Paint Bucket, Mudu, Derica, Half Crate, Litre)
              </p>
            </div>

            <button
              type="button"
              onClick={handleAddSellingUnit}
              className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-lg text-xs font-bold transition-colors flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Unit Option</span>
            </button>
          </div>

          {unitError && (
            <div className="bg-rose-50 border border-rose-200 text-rose-800 rounded-xl px-3 py-2 text-xs font-bold">
              {unitError}
            </div>
          )}

          <div className="space-y-2">
            {sellingUnits.map((u, idx) => (
              <div
                key={idx}
                className="flex items-center gap-2 bg-slate-50 p-2.5 rounded-xl border border-slate-200/70"
              >
                <div className="flex-1">
                  <input
                    type="text"
                    value={u.unitName}
                    onChange={(e) => updateSellingUnit(idx, { unitName: e.target.value })}
                    placeholder="Unit name (e.g., Paint Bucket)"
                    className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-semibold text-slate-900"
                  />
                </div>

                <div className="w-28">
                  <input
                    type="number"
                    min={0}
                    step="any"
                    value={u.conversionFactor}
                    onChange={(e) => updateSellingUnit(idx, { conversionFactor: parseFloat(e.target.value) || 0 })}
                    placeholder="Factor"
                    title="Conversion factor (base units per 1 of this unit)"
                    className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-semibold text-slate-900 text-right"
                  />
                </div>

                <div className="w-36">
                  <input
                    type="number"
                    min={0}
                    step="any"
                    value={u.sellingPrice}
                    onChange={(e) => updateSellingUnit(idx, { sellingPrice: parseFloat(e.target.value) || 0 })}
                    placeholder="Price (₦)"
                    className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-bold text-slate-900 text-right"
                  />
                </div>

                {u.isBaseUnit ? (
                  <span className="text-[10px] bg-emerald-600 text-white font-extrabold px-2 py-1 rounded">
                    BASE
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleRemoveSellingUnit(idx)}
                    className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg"
                    title="Remove unit"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Submit Actions */}
        <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
          <button
            type="button"
            onClick={() => router.back()}
            className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition-colors"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={submitting}
            className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-all shadow-md flex items-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed"
          >
            <Save className="w-4 h-4" />
            <span>
              {submitting
                ? 'Saving...'
                : isEdit
                ? 'Save Changes'
                : 'Save Product to Catalog'}
            </span>
          </button>
        </div>
      </div>
    </form>
  );
}
