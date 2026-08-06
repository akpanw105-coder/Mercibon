import React from 'react';
import { Package, AlertTriangle, Layers, ArrowUpRight, CheckCircle2, RefreshCw } from 'lucide-react';

export function InventoryOverview() {
  const inventoryStats = {
    totalProducts: 48,
    totalStockCount: '16,840 Units',
    lowStockCount: 4,
    outOfStockCount: 1,
    nearReorderCount: 6,
    totalValuation: '₦18,450,000',
    lastAudited: 'Today, 07:00 AM by Mercy Edet John',
  };

  const recentlyAdded = [
    { name: 'Oron Crayfish (Grade A)', category: 'Seafood', date: 'Yesterday', stock: '28 Bags' },
    { name: 'Yellow Garri (Akamkpa)', category: 'Tubers', date: '2 days ago', stock: '50 Bags' },
    { name: 'Foreign Rice 50kg (Caprice)', category: 'Grains', date: '3 days ago', stock: '30 Bags' },
  ];

  return (
    <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/80 shadow-sm space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
        <div>
          <div className="flex items-center gap-2">
            <Package className="w-5 h-5 text-slate-800" />
            <h2 className="text-sm font-bold text-slate-900 tracking-tight">
              Depot Inventory & Stock Audit Snapshot
            </h2>
          </div>
          <p className="text-[11px] text-slate-500">
            Catalog inventory health, stock audit status and reorder levels
          </p>
        </div>

        <button
          type="button"
          onClick={() => alert('Initiating Stock Reconciliation Audit...')}
          className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-bold transition-colors self-start sm:self-auto flex items-center gap-1.5"
        >
          <RefreshCw className="w-3.5 h-3.5 text-slate-600" />
          <span>Audit Inventory</span>
        </button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/70">
          <span className="text-[10px] font-bold text-slate-400 uppercase">Total Products</span>
          <p className="text-lg font-black text-slate-900 mt-1">{inventoryStats.totalProducts}</p>
          <span className="text-[10px] text-slate-500">Active catalog</span>
        </div>

        <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/70">
          <span className="text-[10px] font-bold text-slate-400 uppercase">Total Stock</span>
          <p className="text-lg font-black text-emerald-700 mt-1">{inventoryStats.totalStockCount}</p>
          <span className="text-[10px] text-slate-500">Physical pieces/kg</span>
        </div>

        <div className="p-3 bg-amber-50/70 rounded-xl border border-amber-200/80">
          <span className="text-[10px] font-bold text-amber-800 uppercase">Low Stock Alerts</span>
          <p className="text-lg font-black text-amber-900 mt-1">{inventoryStats.lowStockCount} items</p>
          <span className="text-[10px] text-amber-700">Reorder needed</span>
        </div>

        <div className="p-3 bg-rose-50/70 rounded-xl border border-rose-200/80">
          <span className="text-[10px] font-bold text-rose-800 uppercase">Out of Stock</span>
          <p className="text-lg font-black text-rose-900 mt-1">{inventoryStats.outOfStockCount} item</p>
          <span className="text-[10px] text-rose-700">Stock depleted</span>
        </div>

        <div className="p-3 bg-blue-50/70 rounded-xl border border-blue-200/80">
          <span className="text-[10px] font-bold text-blue-800 uppercase">Near Reorder</span>
          <p className="text-lg font-black text-blue-900 mt-1">{inventoryStats.nearReorderCount} items</p>
          <span className="text-[10px] text-blue-700">&lt; 15% threshold</span>
        </div>

        <div className="p-3 bg-emerald-50/70 rounded-xl border border-emerald-200/80">
          <span className="text-[10px] font-bold text-emerald-800 uppercase">Inventory Value</span>
          <p className="text-lg font-black text-emerald-950 mt-1">{inventoryStats.totalValuation}</p>
          <span className="text-[10px] text-emerald-700">Weighted cost</span>
        </div>
      </div>

      {/* Recently Added Products List */}
      <div className="pt-2">
        <h3 className="text-xs font-bold text-slate-700 mb-2">Recently Received / Added Products</h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {recentlyAdded.map((item) => (
            <div
              key={item.name}
              className="p-2.5 bg-slate-50/80 border border-slate-200/60 rounded-xl flex items-center justify-between text-xs"
            >
              <div>
                <p className="font-bold text-slate-900 truncate">{item.name}</p>
                <span className="text-[10px] text-slate-400">{item.category} • {item.date}</span>
              </div>
              <span className="text-xs font-semibold text-emerald-700 bg-emerald-100/80 px-2 py-0.5 rounded-md">
                {item.stock}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
