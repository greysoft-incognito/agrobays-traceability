import type { FactValue } from './Dictionary';

export type Stage =
  | 'origin'
  | 'production'
  | 'harvest'
  | 'aggregation'
  | 'storage'
  | 'processing'
  | 'distribution'
  | 'buyer';

export type CustodyModel = 'identity_preserved' | 'segregated' | 'mass_balance';

export type GeoPoint = { latitude: number; longitude: number; accuracy: number | null };

export type OriginRegistered = {
  origin_id: string;
  name: string;
  kind: 'point' | 'polygon' | 'facility';
  geometry: GeoPoint[];
  accuracy_m: number | null;
  area_ha: number | null;
  capture_method: 'gps_walk' | 'gps_point';
  facts: Record<string, FactValue>;
};

export type ProductionRecorded = {
  origin_id: string;
  facts: Record<string, FactValue>;
};

export type HarvestCollected = {
  batch_code: string;
  origin_id: string;
  quantity: number;
  unit: string;
  pieces_per_unit: number;
  set_aside_pieces: number;
  location: GeoPoint | null;
  photo_uri: string | null;
};

export type LotReceived = {
  lot_code: string;
  new_lot: boolean;
  custody: CustodyModel;
  inputs: { batch_code: string; declared: number; counted: number }[];
  handover: { driver: string | null; vehicle: string | null; signature: string | null };
};

export type LotGraded = {
  lot_code: string;
  input_quantity: number;
  outputs: { batch_code: string; grade: string; quantity: number }[];
  hygiene: { key: string; label: string; passed: boolean }[];
  /** Inspection readings that are not pass or fail, keyed by dictionary key. */
  facts?: Record<string, FactValue>;
};

export type StorageRecorded = {
  batch_code: string;
  location: string;
  temperature_c: number | null;
  facts: Record<string, FactValue>;
};

export type CratesPacked = {
  source_code: string;
  crate_codes: string[];
  quantity: number;
};

export type LabelsPrinted = {
  crate_codes: string[];
};

export type DispatchSent = {
  dispatch_code: string;
  crate_codes: string[];
  buyer_id: string;
  vehicle: string | null;
  driver: string | null;
};

export type CrateAssigned = {
  crate_code: string;
  buyer_id: string;
  received_at: string | null;
};

export type CorrectionReason = 'counting_mistake' | 'damaged_after' | 'other';

/** Replaces the payload of the event it supersedes; the original stays in history. */
export type EntryCorrected<T extends CorrectableType = CorrectableType> = {
  reason: CorrectionReason;
  note: string | null;
  original_type: T;
  corrected: EventPayloads[T];
};

export type CorrectableType = Exclude<EventType, 'entry.corrected'>;

export type EventPayloads = {
  'origin.registered': OriginRegistered;
  'production.recorded': ProductionRecorded;
  'harvest.collected': HarvestCollected;
  'lot.received': LotReceived;
  'lot.graded': LotGraded;
  'storage.recorded': StorageRecorded;
  'crates.packed': CratesPacked;
  'labels.printed': LabelsPrinted;
  'dispatch.sent': DispatchSent;
  'crate.assigned': CrateAssigned;
  'entry.corrected': EntryCorrected;
};

export type EventType = keyof EventPayloads;

export const eventStages: Record<EventType, Stage> = {
  'origin.registered': 'origin',
  'production.recorded': 'production',
  'harvest.collected': 'harvest',
  'lot.received': 'aggregation',
  'lot.graded': 'processing',
  'storage.recorded': 'storage',
  'crates.packed': 'distribution',
  'labels.printed': 'distribution',
  'dispatch.sent': 'distribution',
  'crate.assigned': 'buyer',
  'entry.corrected': 'storage',
};

export type SyncState = 'queued' | 'syncing' | 'accepted' | 'flagged' | 'rejected';

export type SyncFlag = { code: string; message: string };

export type DomainEvent<T extends EventType = EventType> = {
  id: string;
  type: T;
  stage: Stage;
  occurred_at: string;
  recorded_at: string;
  actor_id: string;
  site_id: string | null;
  payload: EventPayloads[T];
  supersedes: string | null;
  schema_version: number;
  sync_state: SyncState;
  flags: SyncFlag[];
  attempts: number;
  synced_at: string | null;
  resolution: 'left_flagged' | null;
};

export const SCHEMA_VERSION = 1;
