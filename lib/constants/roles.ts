/**
 * Staff roles.
 *
 * Pure configuration — performs no authentication. Roles are referenced by
 * the permission matrix, UI guards and (future) middleware.
 */

export const Roles = {
  OWNER: 'OWNER',
  ADMIN: 'ADMIN',
  STORE_MANAGER: 'STORE_MANAGER',
  CASHIER: 'CASHIER',
  INVENTORY_OFFICER: 'INVENTORY_OFFICER',
  PROCUREMENT_OFFICER: 'PROCUREMENT_OFFICER',
  FINANCE_OFFICER: 'FINANCE_OFFICER',
  SALES_REPRESENTATIVE: 'SALES_REPRESENTATIVE',
  VIEWER: 'VIEWER',
} as const;

export type UserRole = (typeof Roles)[keyof typeof Roles];

export const ALL_ROLES: readonly UserRole[] = Object.values(Roles);

export function isValidRole(value: unknown): value is UserRole {
  return typeof value === 'string' && (ALL_ROLES as readonly string[]).includes(value);
}
