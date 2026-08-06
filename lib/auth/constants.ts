import { Roles } from '@/lib/constants/roles';

/**
 * Authentication & authorization configuration.
 *
 * Route lists and redirect targets are shared by the middleware, guards and
 * auth pages so the protection rules have a single source of truth.
 */

/** Routes that never require authentication. */
export const AUTH_ROUTES = [
  '/login',
  '/register',
  '/forgot-password',
  '/reset-password',
] as const;

/** Every business module guarded by the middleware. */
export const PROTECTED_ROUTES = [
  '/',
  '/inventory',
  '/sales',
  '/customers',
  '/suppliers',
  '/purchases',
  '/finance',
  '/expenses',
  '/reports',
  '/offline',
  '/staff',
  '/settings',
] as const;

/** Where a successful sign-in lands by default. */
export const POST_AUTH_REDIRECT = '/';

/** Query parameter used to remember the intended destination after login. */
export const LOGIN_NEXT_PARAM = 'next';

/** Role assigned to newly registered accounts until an administrator assigns one. */
export const DEFAULT_REGISTRATION_ROLE = Roles.VIEWER;
