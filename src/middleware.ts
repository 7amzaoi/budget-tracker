import { type NextRequest } from 'next/server';
import { updateSession } from '@/lib/supabase/middleware';

export async function middleware(request: NextRequest) {
  return await updateSession(request);
}

export const config = {
  matcher: [
    /*
     * Match all request paths except:
     * - _next/static (static files)
     * - _next/image (image optimization)
     * - static assets and metadata files by extension
     *
     * .webmanifest and .ico must be excluded: the browser fetches
     * /manifest.webmanifest anonymously, and redirecting it to /login made the
     * app impossible to install as a PWA.
     */
    '/((?!_next/static|_next/image|.*[.](?:svg|png|jpg|jpeg|gif|webp|ico|webmanifest|js)$).*)',
  ],
};
