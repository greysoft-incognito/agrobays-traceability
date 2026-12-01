import { NextResponse, type NextRequest } from 'next/server';

export function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get('code')?.trim().toUpperCase() ?? '';

  return NextResponse.redirect(new URL(code ? `/c/${encodeURIComponent(code)}` : '/c', request.url));
}
