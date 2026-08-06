import type { User } from '@supabase/supabase-js';
import { UnauthorizedError, NotAllowedError } from '@/lib/errors/app-error';
import {
  Permissions,
  type Permission,
  getRolePermissions,
} from '@/lib/constants/permissions';
import { getRoleFromUser } from '@/lib/auth/roles';
import type { UserRole } from '@/lib/constants/roles';

/**
 * Authorization helpers built on top of the role/permission matrix in
 * `@/lib/constants/permissions`. These are user-level checks; guards use them
 * to protect server code.
 */

export { Permissions, type Permission };

export function getUserRole(user: User | null | undefined): UserRole | null {
  return getRoleFromUser(user);
}

export function getUserPermissions(user: User | null | undefined): readonly Permission[] {
  const role = getUserRole(user);
  return role ? getRolePermissions(role) : [];
}

export function userHasPermission(user: User | null | undefined, permission: Permission): boolean {
  return getUserPermissions(user).includes(permission);
}

/** Throws when the user is signed out or lacks the permission. */
export function requireUserPermission(
  user: User | null | undefined,
  permission: Permission,
  message?: string,
): void {
  if (!user) {
    throw new UnauthorizedError(
      message ?? 'You must be signed in to perform this action.',
    );
  }
  if (!userHasPermission(user, permission)) {
    throw new NotAllowedError(
      message ?? `Missing required permission "${permission}".`,
    );
  }
}
