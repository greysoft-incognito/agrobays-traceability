import { ApiError } from './errors';
import type { Envelope, Paginated } from './types';

export type FetchLike = (input: string, init?: RequestInit) => Promise<Response>;

export type HttpClientOptions = {
  baseUrl: string;
  token?: string | null;
  fetch?: FetchLike;
  /** Extra RequestInit merged into every call, e.g. Next.js cache hints. */
  init?: RequestInit;
};

type Query = Record<string, string | number | boolean | null | undefined>;

type RequestOptions = {
  query?: Query;
  body?: unknown;
};

/** Thin JSON client that speaks the API's {status, status_code, message, data} envelope. */
export class HttpClient {
  private readonly baseUrl: string;
  private readonly fetcher: FetchLike;

  constructor(private readonly options: HttpClientOptions) {
    this.baseUrl = options.baseUrl.replace(/\/+$/, '');
    this.fetcher = options.fetch ?? ((input, init) => fetch(input, init));
  }

  async get<T>(path: string, query?: Query): Promise<T> {
    return (await this.send<T>('GET', path, { query })).data;
  }

  async getPage<T>(path: string, query?: Query): Promise<Paginated<T>> {
    return this.toPage(await this.send<T[]>('GET', path, { query }));
  }

  /** A page plus the extra top-level keys the endpoint sends beside it. */
  async getPageWith<T, Extra extends object>(path: string, query?: Query): Promise<Paginated<T> & Extra> {
    const envelope = (await this.send<T[]>('GET', path, { query })) as Envelope<T[]> & Extra;
    const { status: _status, status_code: _code, message: _message, data: _data, meta: _meta, errors: _errors, ...extra } =
      envelope;

    return { ...this.toPage(envelope), ...(extra as unknown as Extra) };
  }

  async post<T>(path: string, body?: unknown): Promise<T> {
    return (await this.send<T>('POST', path, { body })).data;
  }

  async put<T>(path: string, body?: unknown): Promise<T> {
    return (await this.send<T>('PUT', path, { body })).data;
  }

  /** Posts and keeps the whole envelope, for endpoints that put extra keys beside `data`. */
  async postEnvelope<T, Extra extends object>(path: string, body?: unknown): Promise<Envelope<T> & Extra> {
    return (await this.send<T>('POST', path, { body })) as Envelope<T> & Extra;
  }

  async patch<T>(path: string, body?: unknown): Promise<T> {
    return (await this.send<T>('PATCH', path, { body })).data;
  }

  async delete<T>(path: string): Promise<T> {
    return (await this.send<T>('DELETE', path, {})).data;
  }

  /** Posts a multipart form, such as a file upload; the browser or runtime sets its boundary. */
  async upload<T>(path: string, form: FormData): Promise<T> {
    return (await this.send<T>('POST', path, { body: form })).data;
  }

  /** Calls an endpoint that answers with a file instead of the JSON envelope. */
  async file(path: string, query?: Query): Promise<Response> {
    const response = await this.fetcher(this.url(path, query), {
      ...this.options.init,
      method: 'GET',
      headers: this.headers(),
    });

    if (!response.ok) {
      throw await this.errorFrom(response);
    }

    return response;
  }

  url(path: string, query?: Query): string {
    const search = new URLSearchParams();

    for (const [key, value] of Object.entries(query ?? {})) {
      if (value !== undefined && value !== null && value !== '') {
        search.set(key, String(value));
      }
    }

    const qs = search.toString();

    return `${this.baseUrl}${path}${qs ? `?${qs}` : ''}`;
  }

  private async send<T>(method: string, path: string, { query, body }: RequestOptions) {
    const headers = this.headers();

    const multipart = body instanceof FormData;

    if (body !== undefined && !multipart) {
      headers.set('Content-Type', 'application/json');
    }

    const response = await this.fetcher(this.url(path, query), {
      ...this.options.init,
      method,
      headers,
      body: body === undefined ? undefined : multipart ? body : JSON.stringify(body),
    });

    if (!response.ok) {
      throw await this.errorFrom(response);
    }

    const payload = (await response.json().catch(() => null)) as Envelope<T> | null;

    if (!payload || payload.status === 'error') {
      throw new ApiError(payload?.message ?? 'Request failed', payload?.status_code ?? response.status, payload?.errors);
    }

    return payload;
  }

  private toPage<T>(envelope: Envelope<T[]>): Paginated<T> {
    return {
      data: envelope.data,
      meta: envelope.meta ?? {
        current_page: 1,
        last_page: 1,
        per_page: envelope.data.length,
        total: envelope.data.length,
        from: envelope.data.length ? 1 : null,
        to: envelope.data.length || null,
      },
    };
  }

  private headers(): Headers {
    const headers = new Headers(this.options.init?.headers);
    headers.set('Accept', 'application/json');

    if (this.options.token) {
      headers.set('Authorization', `Bearer ${this.options.token}`);
    }

    return headers;
  }

  private async errorFrom(response: Response): Promise<ApiError> {
    const payload = (await response.json().catch(() => null)) as Partial<Envelope<unknown>> | null;

    return new ApiError(
      payload?.message ?? (response.statusText || 'Request failed'),
      payload?.status_code ?? response.status,
      payload?.errors,
    );
  }
}
