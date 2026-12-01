/**
 * Contract types for the Agrobays Traceability API.
 *
 * Hand-written from the build plan until the API publishes its OpenAPI spec; they are then
 * replaced by generated types with the same names.
 */

export type Envelope<T> = {
  status: 'success' | 'error';
  status_code: number;
  message: string;
  data: T;
  meta?: PaginationMeta;
  errors?: Record<string, string[]>;
};

export type PaginationMeta = {
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
  from: number | null;
  to: number | null;
};

export type Paginated<T> = {
  data: T[];
  meta: PaginationMeta;
};

export type PageQuery = {
  page?: number;
  per_page?: number;
};

export type AccessLevel = 'producer' | 'client_admin' | 'buyer_auditor' | 'operator';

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

export type Tenant = {
  id: string;
  name: string;
  slug: string;
  commodity: string;
  active_profile: string;
};

export type User = {
  id: string;
  name: string;
  email: string;
  initials: string;
  access_level: AccessLevel;
  tenant: Tenant;
};

export type LoginRequest = {
  email: string;
  password: string;
};

export type LoginResponse = {
  token: string;
  expires_at: string | null;
  user: User;
};

export type ActorRole =
  | 'producer'
  | 'aggregator'
  | 'processor'
  | 'distributor'
  | 'inspector'
  | 'buyer';

export type VerificationStatus = 'verified' | 'pending' | 'rejected';

export type Actor = {
  id: string;
  code: string;
  display_name: string;
  pseudonym: string;
  location_label: string | null;
  roles: ActorRole[];
  login_method: 'phone_otp' | 'email' | 'shared_device';
  verification: {
    status: VerificationStatus;
    since: string | null;
  };
};

export type ActorSummary = {
  total: number;
  verified: number;
  pending: number;
};

export type GeoPoint = { type: 'Point'; coordinates: [number, number] };
export type GeoPolygon = { type: 'Polygon'; coordinates: [number, number][][] };

export type PrecisionLevel = 'high' | 'low' | 'none';

export type Origin = {
  id: string;
  code: string;
  name: string;
  actor_id: string | null;
  kind: 'point' | 'polygon' | 'facility';
  kind_label: string;
  geometry: GeoPoint | GeoPolygon | null;
  precision: {
    decimal_places: number | null;
    accuracy_m: number | null;
    level: PrecisionLevel;
  };
  capture_method: 'gps' | 'map_drawn' | 'address';
};

export type BatchRef = {
  code: string;
  stage: Stage;
  quantity: number;
  unit: string;
};

export type GenealogyNode = BatchRef & {
  title: string;
  lines: string[];
  occurred_at: string | null;
  custody_model: CustodyModel | null;
  on_path: boolean;
  selected: boolean;
  /** Collapsed sibling nodes, such as the other crates split from the same lot. */
  group_count?: number;
};

export type GenealogyLink = {
  from: string;
  to: string;
  kind: 'merge' | 'split' | 'transform' | 'assign';
  quantity: number;
};

export type GenealogyView = 'full' | 'buyer';

export type Genealogy = {
  root: string;
  root_label: string;
  view: GenealogyView;
  traced_origins: number;
  stages: { stage: Stage; label: string; nodes: GenealogyNode[] }[];
  links: GenealogyLink[];
  detail: {
    commodity_label: string;
    origin: string;
    location: string;
    producer: string;
    inspector: string | null;
    share: string;
  };
  privacy_note: string;
};

export type TraceEvent = {
  id: string;
  type: string;
  stage: Stage;
  summary: string;
  batch_code: string | null;
  occurred_at: string;
  recorded_at: string;
  synced_at: string | null;
  recorded_offline: boolean;
  in_progress: boolean;
};

export type CycleStepState = 'done' | 'current' | 'upcoming';

export type DashboardSummary = {
  week: { start: string; end: string };
  stats: {
    collected: { crates: number; farms: number; daily: number[] };
    packed: { crates: number; rejected: number; flagged: number };
    ready: { crates: number; of: number; with_gaps: number };
    unsynced: { events: number; devices: number };
  };
  cycle: {
    status_label: string;
    steps: { key: string; label: string; detail: string; state: CycleStepState }[];
  };
  attention: AttentionItem[];
  activity: TraceEvent[];
};

export type AttentionItem = {
  id: string;
  kind: 'unverified_actor' | 'quantity_breach' | 'device_offline' | 'precision_gap';
  title: string;
  detail: string;
  link: { screen: 'actor' | 'validation' | 'access' | 'origin'; ref: string };
};

export type RequirementResult = {
  key: string;
  title: string;
  scope: string;
  result: 'met' | 'gap';
  subject: string | null;
  fix: string | null;
};

export type ProfileVersionRef = {
  id: string;
  slug: string;
  name: string;
  version: string;
};

export type ValidationRun = {
  id: string;
  batch_code: string;
  profile_version: ProfileVersionRef;
  status: 'met' | 'gaps';
  met: number;
  total: number;
  headline: string;
  summary: string;
  checked_at: string;
  snapshot_hash: string;
  requirements: RequirementResult[];
  blocking_subject: { kind: 'actor' | 'origin'; ref: string; label: string } | null;
};

export type ValidationRequest = {
  batch_code: string;
  profile_version_id: string;
};

export type LotValidation = {
  lot_code: string;
  farm: string;
  crates: number;
  status: 'met' | 'gaps';
  gap_count: number;
  gaps_summary: string | null;
};

export type DocumentField = { label: string; value: string; mono?: boolean };

export type TraceDocument = {
  id: string;
  number: string;
  type: 'movement_certificate';
  type_label: string;
  batch_code: string;
  issued_at: string;
  validation_run_id: string;
  profile_version: ProfileVersionRef & { met: number; total: number };
  content_hash: string;
  verify_path: string;
  fields: DocumentField[];
  lineage: string[];
  downloads: { pdf: string; json: string };
};

export type DocumentListItem = Pick<
  TraceDocument,
  'id' | 'number' | 'batch_code' | 'type_label' | 'issued_at'
>;

export type ProfileStatus = 'enabled' | 'available' | 'planned';

export type Profile = {
  slug: string;
  name: string;
  status: ProfileStatus;
  status_label: string;
  version_label: string;
  description: string;
  latest_version_id: string | null;
};

export type ProfileVersion = ProfileVersionRef & {
  status: 'published' | 'draft';
  published_at: string | null;
  locked: boolean;
  contract: {
    identity: string;
    minimum_data: string;
    rules: string[];
    output: string;
    submission: string;
  };
};

export type DictionaryKey = {
  key: string;
  label: string;
  value_type: 'string' | 'number' | 'date' | 'datetime' | 'enum' | 'file';
  owner: 'core' | 'tenant' | 'profile';
};

export type Member = {
  id: string;
  name: string;
  initials: string;
  devices_label: string;
  access_level: AccessLevel;
  role_label: string;
  status: 'active' | 'offline' | 'invited';
};

export type AccessLogEntry = {
  id: string;
  summary: string;
  occurred_at: string;
  context_label: string;
  decision: 'allowed' | 'denied';
  channel: 'public' | 'buyer' | 'admin' | 'operator';
};

export type PublicCrate = {
  code: string;
  traced: boolean;
  facts: { label: string; value: string }[];
  journey: { stage: Stage; title: string; detail: string; current: boolean }[];
  privacy_note: string;
};
