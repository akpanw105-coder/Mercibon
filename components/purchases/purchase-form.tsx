'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { createPurchase } from '@/lib/purchases-actions';
import { getSuppliersList } from '@/lib/suppliers-actions';
import { getProductList } from '@/lib/inventory-actions';
import type { SupplierListItem, SupplierPaymentTermsView } from '@/lib/suppliers-view';
import type { ProductView } from '@/components/inventory/product-view';
import { SupplierSelector } from './supplier-selector';
import { PurchaseItemRow, type PurchaseDraftItem } from './purchase-item';
import { PurchaseCartSummary } from './purchase-cart';
import { Plus, ShoppingBag, Calendar, FileText, ShieldCheck, AlertCircle, RefreshCw } from 'lucide-react';

function buildDraftItem(id: string, product: ProductView, quantityOrdered: number): PurchaseDraftItem {
  const price = product.buyingPrice || 3200;
  return {
    id,
    productId: product.id,
    productName: product.name,
    sku: product.sku,
    category: product.category,
    unit: product.baseUnit || '50kg Bag',
    quantityOrdered,
    quantityReceived: 0,
    costPrice: price,
    lineTotal: quantityOrdered * price,
  };
}

function seedItems(productList: ProductView[]): PurchaseDraftItem[] {
  if (productList.length === 0) {
    return [];
  }
  const first = productList[0];
  const second = productList[1] || productList[0];
  return [buildDraftItem('item-new-1', first, 50), buildDraftItem('item-new-2', second, 20)];
}

export function PurchaseForm() {
  const router = useRouter();

  // Reference data fetched from the backend
  const [suppliers, setSuppliers] = useState<SupplierListItem[]>([]);
  const [products, setProducts] = useState<ProductView[]>([]);
  const [isLoadingData, setIsLoadingData] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [submitError, setSubmitError] = useState('');

  // Selected supplier
  const [selectedSupplier, setSelectedSupplier] = useState<SupplierListItem | null>(null);

  // PO metadata
  const poNumber = `PO-${new Date().getFullYear()}-${Date.now().toString().slice(-5)}`;
  const [orderDate, setOrderDate] = useState(new Date().toISOString().slice(0, 10));
  const [expectedDeliveryDate, setExpectedDeliveryDate] = useState(
    new Date(Date.now() + 4 * 86_400_000).toISOString().slice(0, 10),
  );
  const [warehouseLocation, setWarehouseLocation] = useState('Calabar Central Depot - Store 1');
  const [paymentTerms, setPaymentTerms] = useState<string>('30 Days Net');
  const [notes, setNotes] = useState('');

  // Items cart state
  const [items, setItems] = useState<PurchaseDraftItem[]>([]);

  // Financial charges
  const [freightCharge, setFreightCharge] = useState(75000);
  const [taxAmount, setTaxAmount] = useState(0);
  const [amountPaid, setAmountPaid] = useState(500000);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccessModal, setIsSuccessModal] = useState(false);

  const loadReferenceData = async () => {
    setIsLoadingData(true);
    setLoadError('');

    const [suppliersResult, productsResult] = await Promise.all([
      getSuppliersList({ page: 1, pageSize: 100 }),
      getProductList({ page: 1, pageSize: 100 }),
    ]);

    if (suppliersResult.error) {
      setLoadError(suppliersResult.error.message);
    } else {
      setSuppliers(suppliersResult.data.items);
      const firstSupplier = suppliersResult.data.items[0] ?? null;
      setSelectedSupplier(firstSupplier);
      if (firstSupplier) {
        setPaymentTerms(firstSupplier.paymentTerms || '30 Days Net');
      }
    }

    if (productsResult.error) {
      setLoadError((prev) => prev || productsResult.error.message);
    } else {
      setProducts(productsResult.data.items);
      setItems((current) =>
        current.length > 0 ? current : seedItems(productsResult.data.items),
      );
    }

    setIsLoadingData(false);
  };

  useEffect(() => {
    let mounted = true;
    (async () => {
      const [suppliersResult, productsResult] = await Promise.all([
        getSuppliersList({ page: 1, pageSize: 100 }),
        getProductList({ page: 1, pageSize: 100 }),
      ]);
      if (!mounted) {
        return;
      }
      if (suppliersResult.error) {
        setLoadError(suppliersResult.error.message);
      } else {
        setSuppliers(suppliersResult.data.items);
        const firstSupplier = suppliersResult.data.items[0] ?? null;
        setSelectedSupplier(firstSupplier);
        if (firstSupplier) {
          setPaymentTerms(firstSupplier.paymentTerms || '30 Days Net');
        }
      }
      if (productsResult.error) {
        setLoadError((prev) => prev || productsResult.error.message);
      } else {
        setProducts(productsResult.data.items);
        setItems(seedItems(productsResult.data.items));
      }
      setIsLoadingData(false);
    })();
    return () => {
      mounted = false;
    };
  }, []);

  const subtotal = items.reduce((acc, item) => acc + item.lineTotal, 0);

  const handleAddItemLine = () => {
    if (products.length === 0) {
      return;
    }
    const defaultProd = products[2] || products[0];
    const newItem = buildDraftItem(`item-new-${Date.now()}`, defaultProd, 10);
    setItems([...items, newItem]);
  };

  const handleUpdateItem = (index: number, updated: PurchaseDraftItem) => {
    const copy = [...items];
    copy[index] = updated;
    setItems(copy);
  };

  const handleRemoveItem = (index: number) => {
    if (items.length <= 1) return;
    setItems(items.filter((_, i) => i !== index));
  };

  const handleSubmit = async () => {
    if (!selectedSupplier) {
      setSubmitError('Please select a supplier to continue.');
      return;
    }
    if (items.length === 0) {
      setSubmitError('Add at least one product line item.');
      return;
    }
    setSubmitError('');
    setIsSubmitting(true);

    const result = await createPurchase({
      purchaseNumber: poNumber,
      supplierId: selectedSupplier.id,
      orderDate,
      expectedDeliveryDate,
      paymentTerms: paymentTerms as SupplierPaymentTermsView,
      warehouseLocation,
      freightCharge,
      taxAmount,
      amountPaid,
      notes,
      items: items.map((item) => ({
        productId: item.productId,
        unitName: item.unit,
        quantityOrdered: item.quantityOrdered,
        costPrice: item.costPrice,
      })),
    });

    setIsSubmitting(false);
    if (result.error) {
      setSubmitError(result.error.message);
      return;
    }
    setIsSuccessModal(true);
  };

  if (isLoadingData) {
    return (
      <div className="p-12 text-center rounded-2xl bg-white border border-slate-200/80 space-y-3">
        <div className="w-12 h-12 bg-slate-100 rounded-2xl animate-pulse mx-auto" />
        <h3 className="text-sm font-black text-slate-800">Preparing Purchase Order Form...</h3>
        <p className="text-xs text-slate-500 max-w-sm mx-auto">
          Loading registered suppliers and product catalogue from the ledger.
        </p>
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="p-12 text-center rounded-2xl bg-white border border-slate-200/80 space-y-3">
        <AlertCircle className="w-12 h-12 text-rose-300 mx-auto" />
        <h3 className="text-sm font-black text-slate-800">Could Not Load Purchase Form</h3>
        <p className="text-xs text-slate-500 max-w-sm mx-auto">{loadError}</p>
        <button
          onClick={loadReferenceData}
          className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-bold transition-colors inline-flex items-center gap-1.5"
        >
          <RefreshCw className="w-3.5 h-3.5" /> Retry
        </button>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Success Modal */}
      {isSuccessModal && selectedSupplier && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full text-center space-y-4 shadow-xl border border-slate-200">
            <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto shadow-inner">
              <ShieldCheck size={36} />
            </div>
            <h3 className="text-xl font-extrabold text-slate-900">Purchase Order Created!</h3>
            <p className="text-xs text-slate-600">
              Purchase Order <strong className="font-mono text-emerald-700">{poNumber}</strong> has been created and transmitted to{' '}
              <strong>{selectedSupplier.companyName}</strong>.
            </p>
            <div className="pt-2 flex flex-col gap-2">
              <button
                onClick={() => router.push('/purchases')}
                className="w-full py-2.5 rounded-xl font-bold text-xs bg-emerald-600 text-white shadow hover:bg-emerald-700"
              >
                Go to Purchase Orders Dashboard
              </button>
              <button
                onClick={() => router.push('/purchases/history')}
                className="w-full py-2.5 rounded-xl font-bold text-xs bg-slate-100 text-slate-700 hover:bg-slate-200"
              >
                View Purchase History & Goods Received
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Inline server / validation error banner */}
      {submitError && (
        <div className="lg:col-span-12 flex items-center gap-2 px-4 py-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-700">
          <AlertCircle size={15} className="shrink-0" /> {submitError}
        </div>
      )}

      {/* Main Form Left Column */}
      <div className="lg:col-span-8 space-y-6">
        {/* Supplier & Dates Card */}
        <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h2 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
              <ShoppingBag size={17} className="text-emerald-600" /> Supplier & Delivery Details
            </h2>
            <span className="font-mono text-xs font-bold px-2.5 py-1 rounded-md bg-slate-100 text-slate-700">
              PO Ref: {poNumber}
            </span>
          </div>

          {/* Supplier Selector */}
          <SupplierSelector
            suppliers={suppliers}
            selectedSupplierId={selectedSupplier?.id ?? ''}
            onSelectSupplier={(sup) => {
              setSelectedSupplier(sup);
              setPaymentTerms(sup.paymentTerms || '30 Days Net');
            }}
          />

          {/* Date Pickers */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs pt-2">
            <div className="space-y-1">
              <label className="block font-semibold text-slate-700 flex items-center gap-1.5">
                <Calendar size={13} className="text-slate-400" /> Order Date
              </label>
              <input
                type="date"
                value={orderDate}
                onChange={(e) => setOrderDate(e.target.value)}
                className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
              />
            </div>

            <div className="space-y-1">
              <label className="block font-semibold text-slate-700 flex items-center gap-1.5">
                <Calendar size={13} className="text-slate-400" /> Expected Delivery Date
              </label>
              <input
                type="date"
                value={expectedDeliveryDate}
                onChange={(e) => setExpectedDeliveryDate(e.target.value)}
                className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
              />
            </div>
          </div>
        </div>

        {/* Product Line Items */}
        <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <h2 className="text-sm font-extrabold text-slate-900">Order Products & Trade Units</h2>
              <p className="text-[11px] text-slate-500">
                Select products, set ordered quantities and buying cost per Nigerian trade unit.
              </p>
            </div>
            <button
              type="button"
              onClick={handleAddItemLine}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100 transition-colors"
            >
              <Plus size={14} /> Add Product Line
            </button>
          </div>

          <div className="space-y-3">
            {items.map((item, idx) => (
              <PurchaseItemRow
                key={item.id}
                item={item}
                index={idx}
                availableProducts={products}
                onUpdate={(updated) => handleUpdateItem(idx, updated)}
                onRemove={() => handleRemoveItem(idx)}
              />
            ))}
          </div>
        </div>

        {/* Special Notes & Instructions */}
        <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-sm space-y-2">
          <label className="block text-xs font-bold text-slate-700 flex items-center gap-1.5">
            <FileText size={14} className="text-slate-400" /> Procurement Notes & Delivery Instructions
          </label>
          <textarea
            rows={3}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Specify driver contact, trailer offloading requirements, or quality inspection checks..."
            className="w-full p-3 text-xs bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 text-slate-800 placeholder:text-slate-400"
          />
        </div>
      </div>

      {/* Right Column Financial Cart Summary */}
      <div className="lg:col-span-4">
        <PurchaseCartSummary
          subtotal={subtotal}
          freightCharge={freightCharge}
          onFreightChange={setFreightCharge}
          taxAmount={taxAmount}
          onTaxChange={setTaxAmount}
          amountPaid={amountPaid}
          onAmountPaidChange={setAmountPaid}
          paymentTerms={paymentTerms}
          onPaymentTermsChange={setPaymentTerms}
          warehouseLocation={warehouseLocation}
          onWarehouseChange={setWarehouseLocation}
          onSubmit={handleSubmit}
          isSubmitting={isSubmitting}
        />
      </div>
    </div>
  );
}
