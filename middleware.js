import { NextResponse } from 'next/server';
import { SESSION_COOKIE, readSession } from './app/lib/admin/auth';

// Guards the content admin: /admin pages and /api/admin endpoints need a
// valid session cookie, except the sign-in page and the sign-in endpoint.
export async function middleware(request) {
  const { pathname } = request.nextUrl;
  const isApi = pathname.startsWith('/api/admin');
  const isPublic = pathname === '/admin/login' || pathname === '/api/admin/login';

  // Changes must come from our own pages (the cookie is SameSite=Strict too).
  if (isApi && !['GET', 'HEAD'].includes(request.method)) {
    const origin = request.headers.get('origin');
    if (origin && new URL(origin).host !== request.headers.get('host')) {
      return NextResponse.json({ error: 'Cross-site request refused.' }, { status: 403 });
    }
  }

  const user = isPublic ? null : await readSession(request.cookies.get(SESSION_COOKIE)?.value);

  if (!isPublic && !user) {
    if (isApi) return NextResponse.json({ error: 'Please sign in again.' }, { status: 401 });
    const url = request.nextUrl.clone();
    url.pathname = '/admin/login';
    url.search = pathname === '/admin' ? '' : `?next=${encodeURIComponent(pathname)}`;
    return NextResponse.redirect(url);
  }

  const res = NextResponse.next();
  res.headers.set('X-Robots-Tag', 'noindex, nofollow');
  res.headers.set('Cache-Control', 'no-store');
  return res;
}

export const config = {
  matcher: ['/admin', '/admin/:path*', '/api/admin/:path*'],
};
