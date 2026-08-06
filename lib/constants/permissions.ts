import { NotAllowedError } from '@/lib/errors/app-error';
import { Roles, type UserRole, isValidRole } from '@/lib/constants/roles';

/**
 * Permission matrix derived from `context/roles-permission.md`.
 *
 * Pure configuration logic — it performs no authentication. It maps the five
 * staff roles to the capabilities each role may exercise, so UI, services and
 * (future) middleware can guard actions consistently.
 */

export const Permissions = {
  // Finance & analytics
  VIEW_PROFIT: 'view_profit',
  VIEW_ANALYTICS: 'view_analytics',
  EXPORT_REPORTS: 'export_reports',
  MANAGE_FINANCE: 'manage_finance',
  VIEW_FINANCE: 'view_finance',
  // Staff & settings
  MANAGE_STAFF: 'manage_staff',
  MANAGE_SETTINGS: 'manage_settings',
  VIEW_STAFF: 'view_staff',
  // Approvals
  APPROVE_CREDIT_LIMITS: 'approve_credit_limits',
  APPROVE_WRITE_OFFS: 'approve_write_offs',
  // Inventory
  MANAGE_INVENTORY: 'manage_inventory',
  MANAGE_CATEGORIES: 'manage_categories',
  MANAGE_UNIT_CONVERSIONS: 'manage_unit_conversions',
  VIEW_INVENTORY: 'view_inventory',
  STOCK_INTAKE: 'stock_intake',
  RECONCILE_STOCK: 'reconcile_stock',
  LOG_DAMAGED_GOODS: 'log_damaged_goods',
  ADJUST_PRICES: 'adjust_prices',
  ADJUST_REORDER_LEVELS: 'adjust_reorder_levels',
  LOG_SHIPMENTS: 'log_shipments',
  UPDATE_PHYSICAL_STOCK: 'update_physical_stock',
  FLAG_DAMAGED_PRODUCTS: 'flag_damaged_products',
  // Customers
  MANAGE_CUSTOMERS: 'manage_customers',
  MANAGE_CREDIT_ACCOUNTS: 'manage_credit_accounts',
  RECORD_DEBT_PAYMENTS: 'record_debt_payments',
  VIEW_CUSTOMERS: 'view_customers',
  // Suppliers & purchases
  MANAGE_SUPPLIERS: 'manage_suppliers',
  PROCESS_PURCHASES: 'process_purchases',
  VIEW_SUPPLIERS: 'view_suppliers',
  CREATE_PURCHASE_ORDERS: 'create_purchase_orders',
  VIEW_PURCHASES: 'view_purchases',
  // Sales
  PROCESS_SALES: 'process_sales',
  ISSUE_RECEIPTS: 'issue_receipts',
  PROCESS_CASH: 'process_cash',
  PROCESS_TRANSFER: 'process_transfer',
  PROCESS_CREDIT: 'process_credit',
  SEARCH_CUSTOMERS: 'search_customers',
  CREATE_CUSTOMERS: 'create_customers',
  VIEW_SALES: 'view_sales',
  VIEW_REPORTS: 'view_reports',
} as const;

export type Permission = (typeof Permissions)[keyof typeof Permissions];

const ALL_PERMISSIONS: readonly Permission[] = Object.values(Permissions);

const PERMISSION_MATRIX: Readonly<Record<UserRole, readonly Permission[]>> = {
  [Roles.OWNER]: ALL_PERMISSIONS,
  [Roles.ADMIN]: [
    Permissions.MANAGE_INVENTORY,
    Permissions.MANAGE_CATEGORIES,
    Permissions.MANAGE_UNIT_CONVERSIONS,
    Permissions.MANAGE_SUPPLIERS,
    Permissions.PROCESS_PURCHASES,
    Permissions.MANAGE_CUSTOMERS,
    Permissions.MANAGE_CREDIT_ACCOUNTS,
    Permissions.RECORD_DEBT_PAYMENTS,
    Permissions.VIEW_SALES,
    Permissions.VIEW_REPORTS,
    Permissions.VIEW_ANALYTICS,
  ],
  [Roles.STORE_MANAGER]: [
    Permissions.STOCK_INTAKE,
    Permissions.RECONCILE_STOCK,
    Permissions.LOG_DAMAGED_GOODS,
    Permissions.ADJUST_PRICES,
    Permissions.ADJUST_REORDER_LEVELS,
    Permissions.VIEW_SUPPLIERS,
    Permissions.CREATE_PURCHASE_ORDERS,
  ],
  [Roles.CASHIER]: [
    Permissions.PROCESS_SALES,
    Permissions.ISSUE_RECEIPTS,
    Permissions.PROCESS_CASH,
    Permissions.PROCESS_TRANSFER,
    Permissions.PROCESS_CREDIT,
    Permissions.SEARCH_CUSTOMERS,
    Permissions.CREATE_CUSTOMERS,
  ],
  [Roles.INVENTORY_OFFICER]: [
    Permissions.LOG_SHIPMENTS,
    Permissions.UPDATE_PHYSICAL_STOCK,
    Permissions.FLAG_DAMAGED_PRODUCTS,
    Permissions.VIEW_INVENTORY,
  ],
  [Roles.PROCUREMENT_OFFICER]: [
    Permissions.MANAGE_SUPPLIERS,
    Permissions.VIEW_SUPPLIERS,
    Permissions.PROCESS_PURCHASES,
    Permissions.CREATE_PURCHASE_ORDERS,
    Permissions.VIEW_PURCHASES,
    Permissions.STOCK_INTAKE,
    Permissions.LOG_SHIPMENTS,
    Permissions.MANAGE_INVENTORY,
    Permissions.MANAGE_CATEGORIES,
    Permissions.MANAGE_UNIT_CONVERSIONS,
    Permissions.VIEW_INVENTORY,
  ],
  [Roles.FINANCE_OFFICER]: [
    Permissions.MANAGE_FINANCE,
    Permissions.VIEW_FINANCE,
    Permissions.RECORD_DEBT_PAYMENTS,
    Permissions.MANAGE_CREDIT_ACCOUNTS,
    Permissions.VIEW_SALES,
    Permissions.VIEW_PURCHASES,
    Permissions.VIEW_SUPPLIERS,
    Permissions.VIEW_REPORTS,
    Permissions.VIEW_ANALYTICS,
    Permissions.VIEW_PROFIT,
    Permissions.EXPORT_REPORTS,
  ],
  [Roles.SALES_REPRESENTATIVE]: [
    Permissions.PROCESS_SALES,
    Permissions.ISSUE_RECEIPTS,
    Permissions.PROCESS_CASH,
    Permissions.PROCESS_TRANSFER,
    Permissions.SEARCH_CUSTOMERS,
    Permissions.CREATE_CUSTOMERS,
    Permissions.VIEW_SALES,
    Permissions.VIEW_CUSTOMERS,
    Permissions.VIEW_REPORTS,
  ],
  [Roles.VIEWER]: [
    Permissions.VIEW_INVENTORY,
    Permissions.VIEW_CUSTOMERS,
    Permissions.VIEW_SUPPLIERS,
    Permissions.VIEW_PURCHASES,
    Permissions.VIEW_FINANCE,
    Permissions.VIEW_STAFF,
    Permissions.VIEW_SALES,
    Permissions.VIEW_REPORTS,
    Permissions.VIEW_ANALYTICS,
    Permissions.VIEW_PROFIT,
    Permissions.EXPORT_REPORTS,
  ],
};

export function getRolePermissions(role: UserRole): readonly Permission[] {
  return PERMISSION_MATRIX[role] ?? [];
}

export function hasPermission(role: UserRole | null | undefined, permission: Permission): boolean {
  if (!role || !isValidRole(role)) {
    return false;
  }
  return (PERMISSION_MATRIX[role] ?? []).includes(permission);
}

export function hasAnyPermission(
  role: UserRole | null | undefined,
  permissions: readonly Permission[],
): boolean {
  return permissions.some((permission) => hasPermission(role, permission));
}

export function hasAllPermissions(
  role: UserRole | null | undefined,
  permissions: readonly Permission[],
): boolean {
  return permissions.every((permission) => hasPermission(role, permission));
}

/** Throws `NotAllowedError` when the role lacks the permission. */
export function assertPermission(role: UserRole | null | undefined, permission: Permission): void {
  if (!hasPermission(role, permission)) {
    throw new NotAllowedError(
      `Role "${role ?? 'unknown'}" does not have the required permission "${permission}".`,
    );
  }
}
