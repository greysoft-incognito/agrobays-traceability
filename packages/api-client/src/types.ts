/**
 * Contract types for the Agrobays Traceability API.
 *
 * Auth, registry, batch and genealogy shapes come from the API's OpenAPI spec
 * (`pnpm --filter @agrobays/api-client generate`). Endpoints the spec does not cover yet
 * (dashboard, validation, documents, profiles, access, public lookup) stay hand-written
 * from the build plan.
 */
import type { components } from './generated/openapi';

type Schemas = components['schemas'];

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

export type AccessLevel = NonNullable<Schemas['UserResource']['access_level']>;

export type Stage =
  | 'origin'
  | 'production'
  | 'harvest'
  | 'aggregation'
  | 'storage'
  | 'processing'
  | 'distribution'
  | 'buyer';

export type CustodyModel = Schemas['CustodyModel'];
export type ActorType = Schemas['ActorType'];
export type VerificationStatus = Schemas['VerificationStatus'];
export type OriginKind = Schemas['OriginKind'];
export type CaptureMethod = Schemas['CaptureMethod'];
export type BatchKind = Schemas['BatchKind'];
export type TraceDirection = Schemas['TraceDirection'];

export type Tenant = Schemas['TenantResource'];

export type User = Pick<Schemas['UserResource'], 'id' | 'name' | 'initials' | 'email' | 'access_level' | 'tenant'>;

export type LoginRequest = {
  email: string;
  password: string;
};

export type LoginResponse = Pick<Schemas['AuthSessionResource'], 'token' | 'expires_at' | 'abilities'> & {
  user: User;
};

/**
 * Actor as the API sends it; `identity` is only present for members who may see identities.
 * The spec types `roles` as an object, but the API sends the list of actor types.
 */
export type ApiActor = Omit<Schemas['ActorResource'], 'roles'> & { roles: ActorType[] };

export type ApiActorSummary = Schemas['ActorSummaryResource'];

/** Origin as the API sends it, geometry in WGS84 exactly as captured. */
export type ApiOrigin = Schemas['OriginResource'];

/** Actor ready for display: legal name when visible, otherwise the pseudonym. */
export type Actor = Pick<ApiActor, 'id' | 'code' | 'type' | 'pseudonym' | 'verification_status'> & {
  display_name: string;
  roles: ActorType[];
  identified: boolean;
  /** Whether the actor is linked to a user account that can sign in. */
  can_sign_in: boolean;
};

export type ActorSummary = {
  total: number;
  verified: number;
  unverified: number;
};

export type PrecisionLevel = 'high' | 'low' | 'none';

export type GeoPoint = { type: 'Point'; coordinates: [number, number] };
export type GeoPolygon = { type: 'Polygon'; coordinates: [number, number][][] };

/** Origin ready for display, with a label and a precision grade derived from the capture. */
export type Origin = Omit<ApiOrigin, 'actor' | 'geometry'> & {
  geometry: GeoPoint | GeoPolygon;
  kind_label: string;
  precision: {
    decimal_places: number | null;
    accuracy_m: number | null;
    level: PrecisionLevel;
  };
};

export type Batch = Schemas['BatchResource'];

export type GenealogyView = 'full' | 'buyer';

export type Genealogy = Schemas['GenealogyResource'];

export type GenealogyNode = Genealogy['stages'][number]['nodes'][number];

export type GenealogyLink = Genealogy['links'][number];

export type TraceEvent = Schemas['TraceEventResource'];

export type TraceStep = Schemas['TraceStepResource'];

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
