import { ApiError } from '@agrobays/api-client';
import { api } from '@/lib/api';

/** Streams a template image to platform admins for the editor's preview. */
export async function GET(
  _request: Request,
  { params }: RouteContext<'/admin/templates/[key]/images/[field]'>,
) {
  const { key, field } = await params;

  try {
    const upstream = await (await api()).templates.image(key, field);

    return new Response(upstream.body, {
      headers: {
        'Content-Type': upstream.headers.get('Content-Type') ?? 'image/jpeg',
        'Cache-Control': 'private, max-age=60',
      },
    });
  } catch (error) {
    if (error instanceof ApiError) {
      return new Response(null, { status: error.status });
    }

    throw error;
  }
}
