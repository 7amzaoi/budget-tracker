import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({
    request,
  });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          );
          supabaseResponse = NextResponse.next({
            request,
          });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  // Refresh session — important for Server Components
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { pathname } = request.nextUrl;
  // Exact/prefix match, never endsWith: `endsWith` would treat any path ending
  // in "/login" (e.g. /dashboard/login) as public.
  const matches = (routes: string[]) =>
    routes.some((r) => pathname === r || pathname.startsWith(r + '/'));

  const authRoutes = ['/login', '/signup']; // sign-in pages
  const publicRoutes = [...authRoutes, '/auth/callback', '/auth/confirm'];

  // Redirect unauthenticated users to login
  if (!user && !matches(publicRoutes)) {
    const url = request.nextUrl.clone();
    url.pathname = '/login';
    return NextResponse.redirect(url);
  }

  // Send signed-in users away from the sign-in pages — but never from
  // /auth/*, which must run to complete the code exchange.
  if (user && matches(authRoutes)) {
    const url = request.nextUrl.clone();
    url.pathname = '/dashboard';
    url.search = '';
    return NextResponse.redirect(url);
  }

  return supabaseResponse;
}
