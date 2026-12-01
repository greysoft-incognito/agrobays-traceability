import { NextResponse, type NextRequest } from 'next/server';

const SESSION_COOKIE = 'agb_session';
const PUBLIC_PREFIXES = ['/login', '/c'];

function isPublic(pathname: string): boolean {
  return PUBLIC_PREFIXES.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`));
}

/** Sends visitors without a session to login before any workspace page renders. */
export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const signedIn = request.cookies.has(SESSION_COOKIE);

  if (pathname === '/login' && signedIn) {
    return NextResponse.redirect(new URL('/', request.url));
  }

  if (!isPublic(pathname) && !signedIn) {
    const login = new URL('/login', request.url);
    login.searchParams.set('next', `${pathname}${search}`);

    return NextResponse.redirect(login);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|.*\\.(?:png|svg|jpg|ico|webp|woff2?)$).*)'],
};
