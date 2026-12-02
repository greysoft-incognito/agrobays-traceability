import { NextResponse } from 'next/server';
import { api, guard } from '@/lib/api';

const forwarded = ['Content-Type', 'Content-Disposition', 'Content-Length'];

/** Streams an evidence file to the browser; the API token stays on the server. */
export async function GET(_request: Request, { params }: RouteContext<'/attachments/[id]'>) {
  const { id } = await params;
  const upstream = await guard((await api()).attachments.download(id));
  const headers = new Headers({ 'Cache-Control': 'private, max-age=300' });

  for (const name of forwarded) {
    const value = upstream.headers.get(name);

    if (value) {
      headers.set(name, value);
    }
  }

  return new NextResponse(upstream.body, { headers });
}
