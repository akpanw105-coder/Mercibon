import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';
import { env } from '@/lib/env';
import type { Database } from '@/types/database';
import {
  AUTH_ROUTES,
  LOGIN_NEXT_PARAM,
  POST_AUTH_REDIRECT,
} from '@/lib/auth/constants';

/**
 * Middleware session refresh + route protection.
 *
 * Runs on every matched request before a page is rendered:
 * - Refreshes the Supabase session and writes refreshed cookies.
 * - Redirects unauthenticated users away from protected routes to `/login`,
 *   remembering the intended destination via the `next` query parameter.
 * - Sends already-authenticated users away from `/login` and `/register`.
 *   `/forgot-password` and `/reset-password` stay accessible so the
 *   password-recovery flow (which carries its own token) is never broken.
 */
export async function updateSession(request: NextRequest): Promise<NextResponse> {
  let supabaseResponse = NextResponse.next({ request });

  const supabase = createServerClient<Database>(
    env.NEXT_PUBLIC_SUPABASE_URL,
    env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          supabaseResponse = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options),
          );
        },
      },
    },
  );

  // IMPORTANT: Do not run any code between createServerClient and
  // supabase.auth.getUser() — the token may be refreshed here.
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const pathname = request.nextUrl.pathname;
  const isAuthRoute = (AUTH_ROUTES as readonly string[]).includes(pathname);

  if (!user && !isAuthRoute) {
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = '/login';
    loginUrl.search = '';
    loginUrl.searchParams.set(LOGIN_NEXT_PARAM, `${pathname}${request.nextUrl.search}`);

    const redirectResponse = NextResponse.redirect(loginUrl);
    supabaseResponse.cookies.getAll().forEach((cookie) =>
      redirectResponse.cookies.set(cookie.name, cookie.value, cookie),
    );
    return redirectResponse;
  }

  if (user && (pathname === '/login' || pathname === '/register')) {
    const dashboardUrl = request.nextUrl.clone();
    dashboardUrl.pathname = POST_AUTH_REDIRECT;
    dashboardUrl.search = '';

    const redirectResponse = NextResponse.redirect(dashboardUrl);
    supabaseResponse.cookies.getAll().forEach((cookie) =>
      redirectResponse.cookies.set(cookie.name, cookie.value, cookie),
    );
    return redirectResponse;
  }

  return supabaseResponse;
}
