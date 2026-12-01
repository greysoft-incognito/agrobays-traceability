import type { DocumentFormat } from '@agrobays/api-client';
import { NextResponse, type NextRequest } from 'next/server';
import { api, guard } from '@/lib/api';

/** Response headers passed from the API's file to the browser. */
const forwarded = ['Content-Type', 'Content-Disposition', 'Content-Length', 'X-Content-Hash'];

/**
 * Streams a generated document to the browser. The API token never leaves the server:
 * this handler adds it and passes the file through.
 */
export async function GET(
  request: NextRequest,
  { params }: RouteContext<'/documents/[id]/download'>,
) {
  const { id } = await params;
  const format: DocumentFormat =
    request.nextUrl.searchParams.get('format') === 'pdf' ? 'pdf' : 'json';

  const upstream = await guard((await api()).documents.download(id, format));
  const headers = new Headers();

  for (const name of forwarded) {
    const value = upstream.headers.get(name);

    if (value) {
      headers.set(name, value);
    }
  }

  return new NextResponse(upstream.body, { headers });
}
