import { NextResponse, type NextRequest } from 'next/server';
import { api, guard } from '@/lib/api';
import { config } from '@/lib/config';
import { Session } from '@/lib/session';

/**
 * Streams a generated document to the browser. The API token never leaves the server:
 * this handler adds it and passes the file through.
 */
export async function GET(request: NextRequest, { params }: RouteContext<'/documents/[id]/download'>) {
  const { id } = await params;
  const format = request.nextUrl.searchParams.get('format') === 'pdf' ? 'pdf' : 'json';
  const document = await guard((await api()).documents.find(id));

  if (config.useMockApi) {
    if (format === 'pdf') {
      return NextResponse.redirect(new URL(`/documents?doc=${encodeURIComponent(id)}&notice=pdf`, request.url));
    }

    return new NextResponse(JSON.stringify(document, null, 2), {
      headers: {
        'Content-Type': 'application/json',
        'Content-Disposition': `attachment; filename="${document.number}.json"`,
      },
    });
  }

  const upstream = await fetch(`${config.apiBaseUrl}${document.downloads[format]}`, {
    headers: { Authorization: `Bearer ${await Session.token()}` },
    cache: 'no-store',
  });

  if (!upstream.ok || !upstream.body) {
    return NextResponse.json({ message: 'The document could not be downloaded.' }, { status: upstream.status });
  }

  return new NextResponse(upstream.body, {
    headers: {
      'Content-Type': upstream.headers.get('Content-Type') ?? 'application/octet-stream',
      'Content-Disposition':
        upstream.headers.get('Content-Disposition') ?? `attachment; filename="${document.number}.${format}"`,
    },
  });
}
