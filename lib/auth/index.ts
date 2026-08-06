/**
 * Authentication & authorization.
 *
 * Server-side auth service, session accessors, RBAC role/permission helpers
 * and route guards. Client components consume the server actions via
 * `@/lib/auth/actions`; never import `@/lib/supabase/server` on the client.
 */

export * from '@/lib/auth/constants';
export * from '@/lib/auth/errors';
export * from '@/lib/auth/roles';
export * from '@/lib/auth/permissions';
export * from '@/lib/auth/session';
export * from '@/lib/auth/guards';
export * from '@/lib/auth/auth';
