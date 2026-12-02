import { Platform } from 'react-native';

import {
  ApiError,
  type AttachmentUpload,
  type Bootstrap,
  type FieldApi,
  type OtpRequestResult,
  type OtpVerifyResult,
  type PushEvent,
  type PushResult,
} from './types';
import type { DictionaryKey } from '@/domain/Dictionary';
import type { EventWireFormat } from './EventWireFormat';

type LabelRange = { prefix: string; from: number; to: number; width?: number };

type RawBootstrap = Omit<Bootstrap, 'code_ranges' | 'commodity' | 'dictionary'> & {
  label_ranges?: LabelRange[];
  dictionary?: Partial<DictionaryKey>[];
  commodity?: Bootstrap['commodity'];
};

const fallbackCommodity: Bootstrap['commodity'] = {
  key: 'eggs',
  name: 'Eggs',
  unit: 'crate',
  pieces_per_unit: 30,
  piece_name: 'egg',
  grades: ['A', 'Reject'],
};

type Envelope<T> = {
  status: string;
  status_code: number;
  message: string;
  data: T;
  errors?: Record<string, string[]>;
};

/** Talks to the Laravel API and unwraps its {status, message, data} envelope. */
export class HttpFieldApi implements FieldApi {
  constructor(
    private readonly baseUrl: string,
    private readonly wire: EventWireFormat,
    private readonly timeoutMs = 20_000,
  ) {}

  requestOtp(phone: string): Promise<OtpRequestResult> {
    return this.send('POST', '/api/v1/auth/otp/request', { phone });
  }

  verifyOtp(phone: string, code: string, deviceName: string): Promise<OtpVerifyResult> {
    return this.send('POST', '/api/v1/auth/otp/verify', { phone, code, device_name: deviceName });
  }

  async uploadAttachment(token: string, deviceId: string, upload: AttachmentUpload): Promise<void> {
    const form = new FormData();

    form.append('id', upload.id);
    form.append('event_id', upload.event_id);
    form.append('file', await HttpFieldApi.filePart(upload), HttpFieldApi.fileName(upload));

    await this.send('POST', '/api/v1/attachments', form, token, { 'X-Device-Id': deviceId });
  }

  /** The device id keeps code ranges per device on the server, matching device_id in sync. */
  async bootstrap(token: string, deviceId: string, since: string | null): Promise<Bootstrap> {
    const query = since ? `?since=${encodeURIComponent(since)}` : '';
    const data = await this.send<RawBootstrap>(
      'GET',
      `/api/v1/sync/bootstrap${query}`,
      undefined,
      token,
      { 'X-Device-Id': deviceId },
    );

    return HttpFieldApi.normalizeBootstrap(data);
  }

  async pushEvents(
    token: string,
    deviceId: string,
    events: PushEvent[],
    queued: number,
  ): Promise<PushResult[]> {
    const data = await this.send<{ results: PushResult[] }>(
      'POST',
      '/api/v1/events/sync',
      {
        device_id: deviceId,
        events: events.map((event) => this.wire.encode(event)),
        queued,
      },
      token,
    );

    return data.results;
  }

  /** Maps the API's bootstrap shape onto what the app stores. */
  private static normalizeBootstrap(raw: RawBootstrap): Bootstrap {
    return {
      ...raw,
      origins: raw.origins ?? [],
      batches: raw.batches ?? [],
      tasks: raw.tasks ?? [],
      buyers: raw.buyers ?? [],
      vehicles: raw.vehicles ?? [],
      commodity: raw.commodity ?? fallbackCommodity,
      dictionary: (raw.dictionary ?? []).map(HttpFieldApi.dictionaryKey),
      code_ranges: (raw.label_ranges ?? []).map((range) => ({
        prefix: range.prefix,
        first: range.from,
        last: range.to,
        width: range.width ?? 4,
      })),
    };
  }

  /** Older servers send only key, label and group; those keys are treated as plain checks. */
  private static dictionaryKey(raw: Partial<DictionaryKey>): DictionaryKey {
    return {
      key: raw.key ?? '',
      label: raw.label ?? raw.key ?? '',
      group: raw.group ?? 'general',
      value_type: raw.value_type ?? (raw.group === 'hygiene' ? 'boolean' : 'string'),
      unit: raw.unit ?? null,
      options: raw.options ?? [],
      subjects: raw.subjects ?? [],
      help: raw.help ?? null,
    };
  }

  private async send<T>(
    method: 'GET' | 'POST',
    path: string,
    body?: unknown,
    token?: string,
    extraHeaders: Record<string, string> = {},
  ): Promise<T> {
    const multipart = body instanceof FormData;
    const controller = new AbortController();
    const timer = setTimeout(
      () => controller.abort(),
      multipart ? this.timeoutMs * 3 : this.timeoutMs,
    );

    let response: Response;

    try {
      response = await fetch(`${this.baseUrl}${path}`, {
        method,
        signal: controller.signal,
        headers: {
          Accept: 'application/json',
          ...(multipart ? {} : { 'Content-Type': 'application/json' }),
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
          ...extraHeaders,
        },
        body: multipart ? body : body === undefined ? undefined : JSON.stringify(body),
      });
    } catch {
      throw new ApiError('Could not reach the server', 0);
    } finally {
      clearTimeout(timer);
    }

    const json = (await response.json().catch(() => null)) as Envelope<T> | null;

    if (!response.ok || !json) {
      throw new ApiError(
        json?.message ?? `Request failed (${response.status})`,
        response.status,
        json?.errors ?? {},
      );
    }

    return json.data;
  }

  /** React Native streams a `{uri, name, type}` part from disk; the browser needs a real Blob. */
  private static async filePart(upload: AttachmentUpload): Promise<Blob> {
    if (Platform.OS === 'web') {
      return (await fetch(upload.uri)).blob();
    }

    return {
      uri: upload.uri,
      name: HttpFieldApi.fileName(upload),
      type: upload.mime,
    } as unknown as Blob;
  }

  private static fileName(upload: AttachmentUpload): string {
    return `${upload.id}.${upload.mime.split('/')[1] ?? 'jpg'}`;
  }
}
