import type { Task } from '@/data/TaskRepository';
import type { Batch } from '@/data/BatchRepository';
import type { CodeRange } from '@/data/CodeAllocator';
import type { Origin } from '@/data/OriginRepository';
import type { DomainEvent, SyncFlag } from '@/domain/events';

export type Actor = {
  id: string;
  name: string;
  short_name: string;
  roles: string[];
  tenant: { id: string; name: string };
  site: { id: string; name: string; locality: string } | null;
};

export type Buyer = { id: string; name: string; kind: string; verified: boolean };

export type Vehicle = { id: string; plate: string; driver: string };

export type Commodity = {
  key: string;
  name: string;
  unit: string;
  pieces_per_unit: number;
  piece_name: string;
  grades: string[];
};

export type HygieneCheck = { key: string; label: string };

export type Bootstrap = {
  actor: Actor;
  commodity: Commodity;
  hygiene_checks: HygieneCheck[];
  origins: Origin[];
  batches: Batch[];
  tasks: Task[];
  buyers: Buyer[];
  vehicles: Vehicle[];
  code_ranges: CodeRange[];
  cursor: string;
};

export type OtpRequestResult = { resend_in: number };

export type OtpVerifyResult = { token: string; actor: Actor };

export type PushEvent = Pick<
  DomainEvent,
  | 'id'
  | 'type'
  | 'stage'
  | 'occurred_at'
  | 'recorded_at'
  | 'actor_id'
  | 'site_id'
  | 'payload'
  | 'supersedes'
  | 'schema_version'
>;

export type AttachmentUpload = { id: string; event_id: string; uri: string; mime: string };

export type PushResult = {
  id: string;
  status: 'accepted' | 'duplicate' | 'flagged' | 'rejected';
  flags: SyncFlag[];
};

/** What the field app needs from the Agrobays API. */
export interface FieldApi {
  requestOtp(phone: string): Promise<OtpRequestResult>;
  verifyOtp(phone: string, code: string, deviceName: string): Promise<OtpVerifyResult>;
  bootstrap(token: string, deviceId: string, since: string | null): Promise<Bootstrap>;
  /** `queued` is how many events stay on the phone after this push. */
  pushEvents(
    token: string,
    deviceId: string,
    events: PushEvent[],
    queued: number,
  ): Promise<PushResult[]>;
  /** Idempotent by `id`: the same file again succeeds, a different file under that id is a 409. */
  uploadAttachment(token: string, deviceId: string, upload: AttachmentUpload): Promise<void>;
}

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly fields: Record<string, string[]> = {},
  ) {
    super(message);
  }

  get isNetwork(): boolean {
    return this.status === 0;
  }

  get isAuth(): boolean {
    return this.status === 401;
  }

  /** The server will never take this request as sent, so retrying is pointless. */
  get isPermanent(): boolean {
    return [409, 413, 415, 422].includes(this.status);
  }
}
