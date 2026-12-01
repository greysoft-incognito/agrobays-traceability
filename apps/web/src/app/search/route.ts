import { NextResponse, type NextRequest } from 'next/server';

/** Turns a code typed in the top bar into the genealogy page for that batch. */
export function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get('q')?.trim().toUpperCase() ?? '';
  const target = code ? `/genealogy/${encodeURIComponent(code)}` : '/genealogy';

  return NextResponse.redirect(new URL(target, request.url));
}
