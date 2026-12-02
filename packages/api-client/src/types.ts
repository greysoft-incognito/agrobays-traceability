/**
 * Contract types for the Agrobays Traceability API.
 *
 * Shapes come from the API's OpenAPI spec (`pnpm --filter @agrobays/api-client generate`); the
 * display shapes built from them live next to their wire types.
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

export type AccessLevel = Schemas['AccessLevel'];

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

export type User = Pick<Schemas['UserResource'], 'id' | 'name' | 'initials' | 'email' | 'access_level' | 'tenant' | 'platform_admin'>;

export type LoginRequest = {
  email: string;
  password: string;
};

export type RegistrationStatus = Schemas['RegistrationStatusResource'];

export type NewAccount = {
  name: string;
  email: string;
  password: string;
  password_confirmation: string;
  /** Invite code or emailed invite; lets the person sign up while sign-ups are closed. */
  invite?: string;
};

/** A new account and the token that signs it in. It belongs to no workspace until invited. */
export type Registration = { user: User; token: string };

export type LoginResponse = Pick<Schemas['AuthSessionResource'], 'token' | 'expires_at' | 'abilities'> & {
  user: User;
};

/** Actor as the API sends it; `identity` is only present for members who may see identities. */
export type ApiActor = Schemas['ActorResource'];

export type ApiActorSummary = Schemas['ActorSummaryResource'];

export type NewActor = Schemas['StoreActorRequest'];

export type ActorChanges = Schemas['UpdateActorRequest'];

export type NewOrigin = Omit<Schemas['StoreOriginRequest'], 'geometry'> & {
  geometry: GeoPoint | GeoPolygon;
};

export type SiteKind = Schemas['SiteKind'];

export type Site = Schemas['SiteResource'];

export type NewSite = Pick<Site, 'name' | 'kind'>;

export type FactSubject = Schemas['FactSubject'];

/** `evidence_id` names the attachment that backs the value. */
export type Fact = Omit<Schemas['FactResource'], 'evidence_file_id'> & { evidence_id: string | null };

export type NewFact = Omit<Schemas['StoreFactRequest'], 'value' | 'evidence_file_id'> & {
  value: string | number | boolean | null;
  evidence_id?: string | null;
};

/** A photo or PDF kept as evidence for an event or a fact. */
export type Attachment = {
  id: string;
  event_id: string | null;
  name: string | null;
  mime: string;
  size: number;
  sha256: string;
  uploaded_by: number | null;
  created_at: string;
  download_url: string;
};

/** Origin as the API sends it, geometry in WGS84 exactly as captured. */
export type ApiOrigin = Schemas['OriginResource'];

/** Actor ready for display: legal name when visible, otherwise the pseudonym. */
export type Actor = Pick<ApiActor, 'id' | 'code' | 'type' | 'roles' | 'pseudonym' | 'verification_status' | 'verified_at'> & {
  display_name: string;
  site_name: string | null;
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
export type Origin = Omit<ApiOrigin, 'actor' | 'geometry' | 'name'> & {
  /** The origin's name, or its code for members the API shows pseudonyms to. */
  name: string;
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

export type DashboardSummary = Schemas['DashboardResource'];

export type AttentionItem = DashboardSummary['attention'][number];

export type CycleStepState = DashboardSummary['cycle']['steps'][number]['state'];

export type RunStatus = Schemas['RunStatus'];

export type ValidationRun = Schemas['ValidationRunResource'];

export type RequirementResult = ValidationRun['requirements'][number];

export type ProfileVersionRef = ValidationRun['profile_version'];

export type ValidationRequest = {
  batch_code: string;
  profile_version_id: string;
};

export type LotValidation = Schemas['LotValidationResource'];

export type TraceDocument = Schemas['DocumentResource'];

export type DocumentField = TraceDocument['fields'][number];

export type DocumentFormat = keyof TraceDocument['downloads'];

export type DocumentListItem = Schemas['DocumentListResource'];

export type Profile = Schemas['ProfileResource'];

export type ProfileStatus = Profile['status'];

export type ProfileVersion = Schemas['ProfileVersionResource'];

export type DictionaryKey = Schemas['DictionaryKeyResource'];

export type EventPayload = Record<string, unknown>;

/** A captured event as stored; `payload` is null for members who see pseudonyms. */
export type CapturedEvent = Omit<Schemas['EventResource'], 'payload'> & {
  payload: EventPayload | null;
};

export type EventFlag = CapturedEvent['flags'][number];

export type EventType = Schemas['StoreEventRequest']['type'];

/** The envelope `POST /events` takes; the payload is checked against the type's published schema. */
export type EventEnvelope = Omit<Schemas['StoreEventRequest'], 'payload'> & {
  payload: EventPayload;
};

export type Member = Schemas['MemberResource'];

export type NewMember = Schemas['StoreMemberRequest'];
export type AccessChannel = Schemas['AccessChannel'];

export type AccessLogEntry = Schemas['AccessLogResource'];

export type PublicCrate = Schemas['PublicCrateResource'];

export type ConfigurationType = 'boolean' | 'number' | 'string' | 'text' | 'email' | 'url' | 'array' | 'file';

/** A runtime setting as the admin configurations endpoint sends it. Secret entries are never sent. */
export type ConfigurationEntry = {
  id: number;
  key: string;
  title: string;
  type: ConfigurationType;
  group: string;
  value: unknown;
  hint: string | null;
  max: number | null;
  choices: string[];
};

export type ConfigurationValues = Record<string, string | number | boolean | null>;

export type WorkspaceStatus = 'active' | 'suspended';

/** A client workspace as platform admins manage it. */
export type Workspace = {
  id: string;
  name: string;
  slug: string;
  status: WorkspaceStatus;
  /** Starter commodity template the workspace was set up with. */
  commodity: string | null;
  /** Slug of the profile lots are checked against by default. */
  active_profile: string | null;
  enabled_profiles: string[];
  /** Whether the storefront crate lookup answers for this workspace. */
  public_lookup: boolean;
  created_at: string | null;
};

export type WorkspaceQuery = PageQuery & { search?: string; status?: WorkspaceStatus };

/** A starter commodity a new workspace can be set up with; `dictionary_keys` is how many fields it installs. */
export type CommodityTemplate = { key: string; name: string; unit: string; dictionary_keys: string };

export type NewWorkspace = {
  name: string;
  slug: string;
  commodity: string;
  /** The first becomes the active profile. */
  profiles: string[];
  public_lookup?: boolean;
  admin: { email?: string | null; phone?: string | null; firstname: string; lastname?: string | null };
};

export type WorkspaceChanges = {
  name?: string;
  active_profile?: string;
  public_lookup?: boolean;
  /** Platform admins only. */
  status?: WorkspaceStatus;
};

export type Commodity = Schemas['CommodityTypeResource'];

export type CommodityStage =
  | 'origin'
  | 'production'
  | 'harvest'
  | 'aggregation'
  | 'storage'
  | 'processing'
  | 'distribution'
  | 'buyer';

export type NewCommodity = {
  key: string;
  name: string;
  /** Counting unit, such as kg or crate. Fixed once batches use it. */
  unit: string;
  pieces_per_unit?: number | null;
  piece_name?: string | null;
  grades?: string[];
  stages: CommodityStage[];
};

export type ValueType = Schemas['ValueType'];

export type NewDictionaryKey = {
  key: string;
  label: string;
  group?: string;
  value_type: ValueType;
  unit?: string | null;
  options?: string[];
  subjects: Schemas['FactSubject'][];
  help?: string | null;
};

/** Options can be added to an enum key, never removed. */
export type DictionaryKeyChanges = Partial<Pick<NewDictionaryKey, 'label' | 'group' | 'unit' | 'options' | 'help'>>;

/** One workspace's metered month. `amount` is empty until a device rate is set. */
export type UsageMonth = {
  /** Only on the platform admin's list. */
  workspace?: Workspace;
  /** First day of the month. */
  month: string;
  active_devices: number | string;
  closed: boolean;
  rate: string | null;
  currency: string | null;
  amount: string | null;
  closed_at: string | null;
};

export type UsageHistory = Paginated<UsageMonth> & { current: UsageMonth };


/** Where a filing stands with the authority it was sent to. */
export type SubmissionStatus = 'queued' | 'submitted' | 'available' | 'rejected' | 'withdrawn' | 'failed';

/** A document filed with an authority, such as a due-diligence statement in EU TRACES. */
export type Submission = {
  id: string;
  document_id: string;
  document_number: string;
  pathway: string;
  environment: string;
  status: SubmissionStatus;
  /** The authority's id for the filing, such as the TRACES DDS identifier. */
  external_id: string | null;
  reference_number: string | null;
  verification_number: string | null;
  /** The authority's message, or why sending failed. */
  detail: string | null;
  attempts: number;
  inputs: Record<string, unknown>;
  submitted_at: string | null;
  checked_at: string | null;
  created_at: string | null;
};

export type SubmissionQuery = PageQuery & {
  status?: SubmissionStatus;
  document_id?: string;
};

/** What the operator adds when filing with EU TRACES. */
export type FilingInputs = {
  activity_type: 'IMPORT' | 'EXPORT' | 'DOMESTIC';
  country_of_activity?: string | null;
  border_cross_country?: string | null;
  description_of_goods?: string | null;
  net_weight_kg?: number | null;
  geolocation_confidential?: boolean;
  comment?: string | null;
};

/** A filing authority, with whether this workspace has saved its credentials. Secrets are never sent. */
export type SubmissionPathway = {
  pathway: string;
  label: string;
  environments: string[];
  configured: boolean;
  environment: string | null;
  /** Names of the inputs a filing takes. */
  inputs: string[];
  updated_at: string | null;
};

export type SubmissionCredentials = {
  environment: string;
  username: string;
  authentication_key: string;
  client_id?: string | null;
};

export type InviteKind = Schemas['InviteKind'];

export type InviteStatus = Schemas['InviteStatus'];

/** A sign-up invite: one emailed address, or a code several people can use. */
export type SignupInvite = Schemas['SignupInviteResource'];

/** What a guest sees of an invite before signing up with it. */
export type InviteLookup = Schemas['InviteLookupResource'];

export type InviteQuery = PageQuery & {
  kind?: InviteKind;
  status?: InviteStatus;
  batch?: string;
  search?: string;
};

/** Expiry and the workspace an invite places people in, shared by both kinds of invite. */
export type InviteOptions = {
  expires_at?: string | null;
  workspace_id?: string | null;
  access_level?: AccessLevel | null;
};

export type NewEmailInvites = InviteOptions & { emails: string[] };

export type NewInviteCodes = InviteOptions & { count: number; max_uses: number };

/** Invites just emailed, and the addresses skipped because they already have an account. */
export type SentEmailInvites = { invites: SignupInvite[]; registered: string[] };

/** Codes just generated and the batch id that lists them together. */
export type GeneratedInviteCodes = { codes: SignupInvite[]; batch: string };
/** One replaceable part of a content template: its default, the admin's replacement and, for images, where to read it. */
export type TemplateField = {
  name: string;
  label: string;
  kind: 'text' | 'image';
  max: number | null;
  default: string | null;
  /** The text in use, placeholders and all; the default until an admin replaces it. */
  value: string | null;
  custom: boolean;
  image_url: string | null;
};

/** Wording and images platform admins can replace, such as the certificate PDF or the public crate page. */
export type ContentTemplate = {
  key: string;
  label: string;
  description: string;
  /** Shown on public pages, readable without signing in. */
  public: boolean;
  /** Placeholders text fields may use, written as :name. */
  args: string[];
  fields: TemplateField[];
  updated_at: string | null;
};

/** A public template's text with placeholders filled in, keyed by field name. */
export type PublicTemplate = Record<string, string>;

/** The crate page's wording, as the public templates endpoint sends it. */
export type CratePageText = {
  traced_badge: string;
  partly_traced_badge: string;
  journey_heading: string;
  privacy_named: string;
  privacy_pseudonymous: string;
  missing_title: string;
  missing_message: string;
};

export type MessageChannel = 'mail' | 'sms';

type MessageText = { subject: string | null; body: string | null; sms: string | null };

/** An email or SMS the platform sends, with the admin's replacements over its defaults. Unused channels are null. */
export type MessageTemplate = MessageText & {
  key: string;
  label: string;
  channels: MessageChannel[];
  /** Placeholders the text may use, written as :name. */
  args: string[];
  custom: boolean;
  custom_fields: (keyof MessageText)[];
  defaults: MessageText;
  updated_at: string | null;
};

/** A null field goes back to its default. */
export type MessageChanges = Partial<MessageText>;
