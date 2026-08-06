import { Roles, type UserRole, ALL_ROLES, isValidRole } from '@/lib/constants/roles';

/**
 * Role metadata & helpers for the RBAC layer.
 *
 * The role strings themselves live in `@/lib/constants/roles` (single source
 * of truth). This module adds presentation labels, a privilege ordering for
 * hierarchy checks, and parsing of a role out of a Supabase user's metadata.
 */

export { Roles, type UserRole, ALL_ROLES, isValidRole };

/** Human-readable label for each role. */
export const ROLE_LABELS: Readonly<Record<UserRole, string>> = {
  [Roles.OWNER]: 'Owner',
  [Roles.ADMIN]: 'Administrator',
  [Roles.STORE_MANAGER]: 'Store Manager',
  [Roles.CASHIER]: 'Cashier',
  [Roles.INVENTORY_OFFICER]: 'Inventory Officer',
  [Roles.PROCUREMENT_OFFICER]: 'Procurement Officer',
  [Roles.FINANCE_OFFICER]: 'Finance Officer',
  [Roles.SALES_REPRESENTATIVE]: 'Sales Representative',
  [Roles.VIEWER]: 'Viewer',
};

/** Numeric privilege weight. Higher = more authority. */
export const ROLE_PRIORITY: Readonly<Record<UserRole, number>> = {
  [Roles.OWNER]: 9,
  [Roles.ADMIN]: 8,
  [Roles.STORE_MANAGER]: 7,
  [Roles.PROCUREMENT_OFFICER]: 6,
  [Roles.FINANCE_OFFICER]: 6,
  [Roles.CASHIER]: 5,
  [Roles.SALES_REPRESENTATIVE]: 5,
  [Roles.INVENTORY_OFFICER]: 5,
  [Roles.VIEWER]: 1,
};

export function getRoleLabel(role: UserRole | null | undefined): string {
  if (!role || !isValidRole(role)) {
    return 'Unassigned';
  }
  return ROLE_LABELS[role];
}

/** True when `role` is `minimum` or above in the privilege hierarchy. */
export function hasMinimumRole(role: UserRole | null | undefined, minimum: UserRole): boolean {
  if (!role || !isValidRole(role)) {
    return false;
  }
  return (ROLE_PRIORITY[role] ?? 0) >= (ROLE_PRIORITY[minimum] ?? 0);
}

/** Parses a role out of user/app metadata. Returns `null` when absent or invalid. */
export function getRoleFromMetadata(
  metadata: Record<string, unknown> | null | undefined,
): UserRole | null {
  const raw = metadata?.role;
  if (typeof raw === 'string' && isValidRole(raw)) {
    return raw;
  }
  return null;
}

/** Resolves the role for a Supabase user (app metadata wins over user metadata). */
export function getRoleFromUser(user: {
  readonly app_metadata?: Record<string, unknown>;
  readonly user_metadata?: Record<string, unknown>;
} | null | undefined): UserRole | null {
  if (!user) {
    return null;
  }
  return getRoleFromMetadata(user.app_metadata) ?? getRoleFromMetadata(user.user_metadata);
}
