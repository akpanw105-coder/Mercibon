'use client';

import React from 'react';
import { SyncQueueItem } from '@/lib/mock-offline-data';
import {
  ShoppingCart,
  Package,
  Boxes,
  Users,
  Truck,
  ShoppingBag,
  Receipt,
  FileCheck,
  UserCheck,
  ArrowRight,
} from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';

interface PendingActionCardProps {
  moduleName: SyncQueueItem['module'];
  items: SyncQueueItem[];
}

export function PendingActionCard({ moduleName, items }: PendingActionCardProps) {
  const getModuleConfig = (name: SyncQueueItem['module']) => {
    switch (name) {
      case 'POS Sales':
        return { icon: ShoppingCart, color: 'emerald', label: 'POS Sales Checkout' };
      case 'Product Creation':
        return { icon: Package, color: 'blue', label: 'Product Catalog SKUs' };
      case 'Inventory Adjustments':
        return { icon: Boxes, color: 'purple', label: 'Stock Intake & Adjustments' };
      case 'Customer Payments':
        return { icon: Users, color: 'amber', label: 'Debtor Receipts' };
      case 'Supplier Payments':
        return { icon: Truck, color: 'indigo', label: 'Vendor Credit Payments' };
      case 'Purchase Orders':
        return { icon: ShoppingBag, color: 'slate', label: 'PO Requisitions' };
      case 'Goods Received':
        return { icon: FileCheck, color: 'teal', label: 'GRN Depot Intake' };
      case 'Expense Entries':
        return { icon: Receipt, color: 'rose', label: 'Shop Operating Expenses' };
      case 'Staff Records':
        return { icon: UserCheck, color: 'cyan', label: 'Staff Audit Logs' };
    }
  };

  const config = getModuleConfig(moduleName);
  const IconComponent = config.icon;

  const pendingCount = items.length;
  const totalValue = items.reduce((acc, curr) => acc + (curr.amount || 0), 0);
  const hasFailed = items.some((i) => i.status === 'Failed');

  return (
    <Card className="border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm hover:shadow-md transition-all">
      <CardContent className="p-4 sm:p-5 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200">
              <IconComponent className="w-5 h-5 text-emerald-600" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                {config.label}
              </h4>
              <span className="text-[11px] text-slate-500 font-medium">
                {pendingCount} Pending Operation{pendingCount === 1 ? '' : 's'}
              </span>
            </div>
          </div>

          <Badge variant={hasFailed ? 'danger' : pendingCount > 0 ? 'warning' : 'outline'}>
            {hasFailed ? 'Has Errors' : pendingCount > 0 ? 'Queued' : 'Synced'}
          </Badge>
        </div>

        {totalValue > 0 && (
          <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/60 flex items-center justify-between text-xs">
            <span className="text-slate-500 font-medium">Total Queued Value:</span>
            <span className="font-extrabold text-emerald-600 font-mono">
              ₦{totalValue.toLocaleString()}
            </span>
          </div>
        )}

        <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
          <span className="text-slate-400 font-mono text-[11px]">
            {items[0]?.date ? `Last: ${items[0].date}` : 'No queued changes'}
          </span>
          <Link
            href={`/offline/sync?module=${encodeURIComponent(moduleName)}`}
            className="text-xs font-bold text-blue-600 hover:text-blue-800 flex items-center gap-1"
          >
            <span>Inspect Queue</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}
