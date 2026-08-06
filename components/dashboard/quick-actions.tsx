import React from 'react';
import Link from 'next/link';
import {
  TrendingUp,
  PlusCircle,
  Truck,
  Receipt,
  UserPlus,
  Users,
  FileBarChart,
  UserCheck,
} from 'lucide-react';

interface QuickActionItem {
  id: string;
  label: string;
  description: string;
  icon: React.ReactNode;
  colorClass: string;
  bgClass: string;
  href?: string;
  onClickMessage?: string;
}

export function QuickActions() {
  const actions: QuickActionItem[] = [
    {
      id: 'sales',
      label: 'Sales Ledger',
      description: 'View sales history & ledger',
      icon: <TrendingUp className="w-5 h-5" />,
      colorClass: 'text-white',
      bgClass: 'bg-gradient-to-r from-emerald-600 to-teal-700 hover:from-emerald-700 hover:to-teal-800 shadow-emerald-900/10',
      href: '/sales',
    },
    {
      id: 'add-product',
      label: 'Add Product',
      description: 'Create new catalog item',
      icon: <PlusCircle className="w-5 h-5 text-emerald-700" />,
      colorClass: 'text-slate-800',
      bgClass: 'bg-white border border-slate-200/90 hover:bg-slate-50 hover:border-emerald-300',
      href: '/inventory/products',
    },
    {
      id: 'receive-stock',
      label: 'Receive Stock',
      description: 'Log supplier shipment',
      icon: <Truck className="w-5 h-5 text-blue-600" />,
      colorClass: 'text-slate-800',
      bgClass: 'bg-white border border-slate-200/90 hover:bg-slate-50 hover:border-blue-300',
      href: '/suppliers',
    },
    {
      id: 'record-expense',
      label: 'Record Expense',
      description: 'Add fuel, transport or bills',
      icon: <Receipt className="w-5 h-5 text-purple-600" />,
      colorClass: 'text-slate-800',
      bgClass: 'bg-white border border-slate-200/90 hover:bg-slate-50 hover:border-purple-300',
      href: '/finance',
    },
    {
      id: 'add-customer',
      label: 'Add Customer',
      description: 'Register wholesale or credit buyer',
      icon: <UserPlus className="w-5 h-5 text-teal-600" />,
      colorClass: 'text-slate-800',
      bgClass: 'bg-white border border-slate-200/90 hover:bg-slate-50 hover:border-teal-300',
      href: '/customers',
    },
    {
      id: 'add-supplier',
      label: 'Add Supplier',
      description: 'Register farm or grain dealer',
      icon: <Users className="w-5 h-5 text-amber-600" />,
      colorClass: 'text-slate-800',
      bgClass: 'bg-white border border-slate-200/90 hover:bg-slate-50 hover:border-amber-300',
      href: '/suppliers',
    },
    {
      id: 'view-reports',
      label: 'View Reports',
      description: 'Sales, profit & stock audit',
      icon: <FileBarChart className="w-5 h-5 text-indigo-600" />,
      colorClass: 'text-slate-800',
      bgClass: 'bg-white border border-slate-200/90 hover:bg-slate-50 hover:border-indigo-300',
      href: '/reports',
    },
    {
      id: 'manage-staff',
      label: 'Manage Staff',
      description: 'Staff roles & active shifts',
      icon: <UserCheck className="w-5 h-5 text-slate-700" />,
      colorClass: 'text-slate-800',
      bgClass: 'bg-white border border-slate-200/90 hover:bg-slate-50 hover:border-slate-400',
      href: '/staff',
    },
  ];

  return (
    <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/80 shadow-sm space-y-3">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-sm font-bold text-slate-900 tracking-tight">Quick Business Actions</h2>
          <p className="text-[11px] text-slate-500">Fast access to common daily operations</p>
        </div>
        <span className="text-[10px] font-extrabold uppercase bg-emerald-50 text-emerald-800 border border-emerald-200/80 px-2 py-0.5 rounded-full">
          Shortcuts
        </span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2.5">
        {actions.map((act) => {
          if (act.href) {
            return (
              <Link
                key={act.id}
                href={act.href}
                className={`flex flex-col items-center text-center p-3 rounded-xl transition-all shadow-xs hover:shadow-md active:scale-95 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 ${act.bgClass}`}
              >
                <div className="p-2 rounded-lg transition-transform group-hover:scale-110">
                  {act.icon}
                </div>
                <span className={`text-xs font-bold mt-1.5 leading-tight ${act.colorClass}`}>
                  {act.label}
                </span>
              </Link>
            );
          }

          return (
            <button
              key={act.id}
              type="button"
              onClick={() => act.onClickMessage && alert(act.onClickMessage)}
              className={`flex flex-col items-center text-center p-3 rounded-xl transition-all shadow-xs hover:shadow-md active:scale-95 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 ${act.bgClass}`}
            >
              <div className="p-2 rounded-lg transition-transform group-hover:scale-110">
                {act.icon}
              </div>
              <span className={`text-xs font-bold mt-1.5 leading-tight ${act.colorClass}`}>
                {act.label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
