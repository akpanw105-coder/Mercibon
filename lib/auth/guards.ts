import type { User } from '@supabase/supabase-js';
import { requireUser } from '@/lib/auth/session';
import { getUserRole, userHasPermission } from '@/lib/auth/permissions';
import { NotAllowedError } from '@/lib/errors/app-error';
import type { UserRole } from '@/lib/constants/roles';
import type { Permission } from '@/lib/constants/permissions';

/**
 * Reusable authorization guards for server code.
 *
 * Each guard resolves the current user, enforces the requirement, and throws
 * an `AppError` (`UnauthorizedError` / `NotAllowedError`) when it fails so the
 * caller can handle it consistently.
 */

export async function requireRole(
  roles: readonly UserRole[],
  message?: string,
): Promise<User> {
  const user = await requireUser();
  const role = getUserRole(user);
  if (!role || !roles.includes(role)) {
    throw new NotAllowedError(
      message ?? `Access restricted to roles: ${roles.join(', ')}.`,
    );
  }
  return user;
}

export async function requirePermission(
  permission: Permission,
  message?: string,
): Promise<User> {
  const user = await requireUser();
  if (!userHasPermission(user, permission)) {
    throw new NotAllowedError(
      message ?? `Missing required permission "${permission}".`,
    );
  }
  return user;
}
