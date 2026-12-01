import type {
  AccessLogEntry,
  Actor,
  DashboardSummary,
  DictionaryKey,
  DocumentField,
  Genealogy,
  GenealogyView,
  LotValidation,
  Member,
  Origin,
  Profile,
  ProfileVersion,
  PublicCrate,
  TraceDocument,
  TraceEvent,
  User,
  ValidationRun,
} from '../types';

/** Sample Eggs@Agrobays workspace used until the API is live. */
export const tenant = {
  id: 'ten_eggs',
  name: 'Eggs@Agrobays',
  slug: 'eggs-agrobays',
  commodity: 'Eggs',
  active_profile: 'Domestic Movement',
};

export const users: (User & { password: string })[] = [
  {
    id: 'usr_obi',
    name: 'Obi',
    email: 'obi@agrobays.test',
    initials: 'OB',
    access_level: 'client_admin',
    tenant,
    password: 'password',
  },
  {
    id: 'usr_buyer',
    name: 'Business buyer B-0042',
    email: 'buyer@agrobays.test',
    initials: 'B',
    access_level: 'buyer_auditor',
    tenant,
    password: 'password',
  },
];

export const actors: Actor[] = [
  {
    id: 'act_31',
    code: 'ACT-0031',
    display_name: 'Danjuma Layers Farm',
    pseudonym: 'FA-7Q2',
    location_label: 'Kaduna South',
    roles: ['producer'],
    login_method: 'phone_otp',
    verification: { status: 'verified', since: '2026-11-02T09:00:00+01:00' },
  },
  {
    id: 'act_38',
    code: 'ACT-0038',
    display_name: 'Kakuri Layers',
    pseudonym: 'FA-3K9',
    location_label: 'Kaduna South',
    roles: ['producer'],
    login_method: 'phone_otp',
    verification: { status: 'verified', since: '2026-11-04T09:00:00+01:00' },
  },
  {
    id: 'act_47',
    code: 'ACT-0047',
    display_name: 'Rigasa Poultry',
    pseudonym: 'FA-8M4',
    location_label: 'Igabi',
    roles: ['producer'],
    login_method: 'phone_otp',
    verification: { status: 'pending', since: '2026-11-20T11:30:00+01:00' },
  },
  {
    id: 'act_02',
    code: 'ACT-0002',
    display_name: 'Agrobays Collection Point',
    pseudonym: 'CP-1B7',
    location_label: 'Barnawa',
    roles: ['aggregator', 'processor', 'distributor'],
    login_method: 'shared_device',
    verification: { status: 'verified', since: '2026-10-28T09:00:00+01:00' },
  },
  {
    id: 'act_09',
    code: 'ACT-0009',
    display_name: 'A. Musa',
    pseudonym: 'ACT-2B5',
    location_label: null,
    roles: ['inspector'],
    login_method: 'phone_otp',
    verification: { status: 'verified', since: '2026-10-30T09:00:00+01:00' },
  },
  {
    id: 'act_112',
    code: 'ACT-0112',
    display_name: 'Business buyer B-0042',
    pseudonym: 'B-0042',
    location_label: null,
    roles: ['buyer'],
    login_method: 'email',
    verification: { status: 'verified', since: '2026-11-10T09:00:00+01:00' },
  },
];

export const origins: Origin[] = [
  {
    id: 'org_21',
    code: 'ORG-0021',
    name: 'Danjuma Layers Farm',
    actor_id: 'act_31',
    kind: 'facility',
    kind_label: 'Facility point',
    geometry: { type: 'Point', coordinates: [7.418012, 10.474031] },
    precision: { decimal_places: 6, accuracy_m: 6, level: 'high' },
    capture_method: 'gps',
  },
  {
    id: 'org_24',
    code: 'ORG-0024',
    name: 'Kakuri Layers',
    actor_id: 'act_38',
    kind: 'facility',
    kind_label: 'Facility point',
    geometry: { type: 'Point', coordinates: [7.430551, 10.468212] },
    precision: { decimal_places: 6, accuracy_m: 9, level: 'high' },
    capture_method: 'gps',
  },
  {
    id: 'org_29',
    code: 'ORG-0029',
    name: 'Rigasa Poultry',
    actor_id: 'act_47',
    kind: 'facility',
    kind_label: 'Facility point',
    geometry: { type: 'Point', coordinates: [7.3654, 10.5531] },
    precision: { decimal_places: 4, accuracy_m: 40, level: 'low' },
    capture_method: 'gps',
  },
  {
    id: 'org_03',
    code: 'ORG-0003',
    name: 'Agrobays Collection Point',
    actor_id: 'act_02',
    kind: 'facility',
    kind_label: 'Named facility',
    geometry: { type: 'Point', coordinates: [7.4462, 10.4881] },
    precision: { decimal_places: null, accuracy_m: null, level: 'none' },
    capture_method: 'address',
  },
];

export const activity: TraceEvent[] = [
  {
    id: 'evt_4',
    type: 'split',
    stage: 'distribution',
    summary: 'Split into 40 labelled crates',
    batch_code: 'G-0412-A',
    occurred_at: '2026-11-27T15:10:00+01:00',
    recorded_at: '2026-11-27T15:10:00+01:00',
    synced_at: '2026-11-27T15:11:00+01:00',
    recorded_offline: false,
    in_progress: true,
  },
  {
    id: 'evt_3',
    type: 'transform',
    stage: 'processing',
    summary: 'Hygiene check passed, graded',
    batch_code: 'H-0412',
    occurred_at: '2026-11-27T10:05:00+01:00',
    recorded_at: '2026-11-27T10:05:00+01:00',
    synced_at: '2026-11-27T10:06:00+01:00',
    recorded_offline: false,
    in_progress: false,
  },
  {
    id: 'evt_2',
    type: 'merge',
    stage: 'aggregation',
    summary: '3 farm batches merged',
    batch_code: 'AG-0188',
    occurred_at: '2026-11-26T14:20:00+01:00',
    recorded_at: '2026-11-26T14:20:00+01:00',
    synced_at: '2026-11-26T14:21:00+01:00',
    recorded_offline: false,
    in_progress: false,
  },
  {
    id: 'evt_1',
    type: 'harvest',
    stage: 'harvest',
    summary: 'Collection recorded offline',
    batch_code: 'H-0412',
    occurred_at: '2026-11-26T07:30:00+01:00',
    recorded_at: '2026-11-26T07:30:00+01:00',
    synced_at: '2026-11-26T07:52:00+01:00',
    recorded_offline: true,
    in_progress: false,
  },
];

export const dashboard: DashboardSummary = {
  week: { start: '2026-11-23', end: '2026-11-28' },
  stats: {
    collected: { crates: 108, farms: 3, daily: [30, 45, 40, 100, 20, 8] },
    packed: { crates: 102, rejected: 7, flagged: 1 },
    ready: { crates: 73, of: 102, with_gaps: 29 },
    unsynced: { events: 3, devices: 1 },
  },
  cycle: {
    status_label: 'Packing in progress',
    steps: [
      { key: 'collected', label: 'Collected', detail: 'Thu · 3 farm batches', state: 'done' },
      { key: 'aggregated', label: 'Aggregated', detail: 'Thu · lot AG-0188', state: 'done' },
      { key: 'graded', label: 'Checked and graded', detail: 'Fri · 3 checks passed', state: 'done' },
      { key: 'packed', label: 'Packed', detail: 'Fri · 102 crates, 3 unsynced', state: 'current' },
      { key: 'buyers', label: 'To buyers', detail: 'Sat 28 Nov · pickup', state: 'upcoming' },
    ],
  },
  attention: [
    {
      id: 'att_1',
      kind: 'unverified_actor',
      title: 'Rigasa Poultry is not verified',
      detail: 'Blocks certificates for 29 crates, AB-2353 to AB-2381',
      link: { screen: 'actor', ref: 'ACT-0047' },
    },
    {
      id: 'att_2',
      kind: 'quantity_breach',
      title: 'Over-count on G-0414-A',
      detail: '29 crates packed from a 28-crate lot. Flagged, not blocked.',
      link: { screen: 'validation', ref: 'AB-2360' },
    },
    {
      id: 'att_3',
      kind: 'device_offline',
      title: 'Collection point phone offline',
      detail: 'Since Fri 16:40 · 3 packing events queued',
      link: { screen: 'access', ref: 'mem_cp' },
    },
  ],
  activity,
};

const crateEvents: TraceEvent[] = [
  {
    ...activity[0]!,
    summary: 'Split into 40 crates, labels AB-2280 to AB-2319',
  },
  {
    ...activity[1]!,
    summary: 'Hygiene check and grading: 42 in, 40 Grade A, 2 rejects',
  },
  {
    ...activity[2]!,
    summary: 'Merged with H-0413 and H-0414 into AG-0188',
  },
  {
    ...activity[3]!,
    summary: 'Collected at Danjuma Layers Farm, recorded offline',
  },
];

export const batchEvents: Record<string, TraceEvent[]> = {
  'AB-2291': crateEvents,
  'H-0412': crateEvents.slice(1),
  'AG-0188': crateEvents.slice(1),
  'G-0412-A': crateEvents,
  'AB-2360': crateEvents.map((event) => ({
    ...event,
    summary: event.summary
      .replace('Danjuma Layers Farm', 'Rigasa Poultry')
      .replace('40 crates, labels AB-2280 to AB-2319', '29 crates, labels AB-2353 to AB-2381'),
  })),
};

batchEvents['H-0414'] = batchEvents['AB-2360']!.slice(1);
batchEvents['G-0414-A'] = batchEvents['AB-2360']!;

type Names = { farmA: string; farmB: string; farmC: string; producer: string; inspector: string; buyer: string };

/** Replaces actor names in an event summary with the pseudonyms outsiders see. */
export function pseudonymiseEvent(event: TraceEvent): TraceEvent {
  let summary = event.summary;

  for (const actor of actors) {
    summary = summary.replaceAll(actor.display_name, `Farm ${actor.pseudonym}`);
  }

  return { ...event, summary };
}

const names: Record<GenealogyView, Names> = {
  full: {
    farmA: 'Danjuma Layers Farm',
    farmB: 'Kakuri Layers',
    farmC: 'Rigasa Poultry',
    producer: 'Ibrahim Danjuma · verified',
    inspector: 'A. Musa',
    buyer: 'Business buyer B-0042',
  },
  buyer: {
    farmA: 'Farm FA-7Q2, Kaduna South',
    farmB: 'Farm FA-3K9, Kaduna South',
    farmC: 'Farm FA-8M4, Igabi',
    producer: 'Hidden (ACT-7Q2)',
    inspector: 'Hidden (ACT-2B5)',
    buyer: 'Buyer hidden',
  },
};

const ancestors: Record<string, { crate: string; label: string }> = {
  'H-0412': { crate: 'AB-2291', label: 'Harvest batch' },
  'AG-0188': { crate: 'AB-2291', label: 'Collection lot' },
  'G-0412-A': { crate: 'AB-2291', label: 'Graded lot' },
  'H-0414': { crate: 'AB-2360', label: 'Harvest batch' },
  'G-0414-A': { crate: 'AB-2360', label: 'Graded lot' },
};

export function genealogyFor(code: string, view: GenealogyView): Genealogy | null {
  const ancestor = ancestors[code];

  if (ancestor) {
    const tree = genealogyFor(ancestor.crate, view)!;

    return {
      ...tree,
      root: code,
      root_label: ancestor.label,
      stages: tree.stages.map((column) => ({
        ...column,
        nodes: column.nodes.map((node) => ({ ...node, selected: node.code === code })),
      })),
    };
  }

  const isRigasa = code === 'AB-2360';

  if (code !== 'AB-2291' && !isRigasa) {
    return null;
  }

  const n = names[view];
  const harvestPath = isRigasa ? 'H-0414' : 'H-0412';
  const gradedPath = isRigasa ? 'G-0414-A' : 'G-0412-A';

  return {
    root: code,
    root_label: 'Crate',
    view,
    traced_origins: 1,
    stages: [
      {
        stage: 'harvest',
        label: 'Harvest · Thu 26 Nov',
        nodes: [
          { code: 'H-0412', title: n.farmA, lines: ['42 crates'], quantity: 42 },
          { code: 'H-0413', title: n.farmB, lines: ['36 crates'], quantity: 36 },
          { code: 'H-0414', title: n.farmC, lines: ['30 crates'], quantity: 30 },
        ].map((node) => ({
          ...node,
          stage: 'harvest' as const,
          unit: 'crate',
          occurred_at: '2026-11-26T07:30:00+01:00',
          custody_model: null,
          on_path: node.code === harvestPath,
          selected: false,
        })),
      },
      {
        stage: 'aggregation',
        label: 'Aggregation · merge',
        nodes: [
          {
            code: 'AG-0188',
            title: 'Collection point, Barnawa',
            lines: ['108 crates · 3 inputs', 'Identity preserved'],
            stage: 'aggregation',
            quantity: 108,
            unit: 'crate',
            occurred_at: '2026-11-26T14:20:00+01:00',
            custody_model: 'identity_preserved',
            on_path: true,
            selected: false,
          },
        ],
      },
      {
        stage: 'processing',
        label: 'Processing · transform',
        nodes: [
          { code: 'G-0412-A', title: 'Grade A · 40 crates', lines: ['Hygiene check passed'], quantity: 40 },
          { code: 'G-0412-R', title: 'Rejects · 2 crates', lines: [], quantity: 2 },
          { code: 'G-0413-A', title: 'Grade A · 33 crates', lines: [], quantity: 33 },
          { code: 'G-0414-A', title: 'Grade A · 28 crates', lines: [], quantity: 28 },
        ].map((node) => ({
          ...node,
          stage: 'processing' as const,
          unit: 'crate',
          occurred_at: '2026-11-27T10:05:00+01:00',
          custody_model: 'identity_preserved' as const,
          on_path: node.code === gradedPath,
          selected: false,
        })),
      },
      {
        stage: 'distribution',
        label: 'Distribution · split',
        nodes: [
          {
            code,
            title: '1 crate · 30 eggs',
            lines: ['Packed Fri 27 Nov'],
            stage: 'distribution',
            quantity: 1,
            unit: 'crate',
            occurred_at: '2026-11-27T15:10:00+01:00',
            custody_model: 'identity_preserved',
            on_path: true,
            selected: true,
          },
          {
            code: isRigasa ? '+28 crates' : '+39 crates',
            title: isRigasa ? 'AB-2353 to AB-2381' : 'AB-2280 to AB-2319',
            lines: [],
            stage: 'distribution',
            quantity: isRigasa ? 28 : 39,
            unit: 'crate',
            occurred_at: '2026-11-27T15:10:00+01:00',
            custody_model: 'identity_preserved',
            on_path: false,
            selected: false,
            group_count: isRigasa ? 28 : 39,
          },
        ],
      },
      {
        stage: 'buyer',
        label: 'Buyer',
        nodes: [
          {
            code: 'Sat 28 Nov',
            title: n.buyer,
            lines: ['Awaiting pickup'],
            stage: 'buyer',
            quantity: 1,
            unit: 'crate',
            occurred_at: null,
            custody_model: null,
            on_path: false,
            selected: false,
          },
        ],
      },
    ],
    links: [
      { from: 'H-0412', to: 'AG-0188', kind: 'merge', quantity: 42 },
      { from: 'H-0413', to: 'AG-0188', kind: 'merge', quantity: 36 },
      { from: 'H-0414', to: 'AG-0188', kind: 'merge', quantity: 30 },
      { from: 'AG-0188', to: gradedPath, kind: 'transform', quantity: isRigasa ? 28 : 40 },
      { from: gradedPath, to: code, kind: 'split', quantity: 1 },
    ],
    detail: {
      commodity_label: 'Eggs, Grade A · 30 pieces',
      origin: isRigasa ? n.farmC : n.farmA,
      location: isRigasa ? 'Facility point · 4 dp · ±40 m' : 'Facility point · 6 dp · ±6 m',
      producer: isRigasa ? (view === 'full' ? 'Rigasa Poultry · pending' : 'Hidden (ACT-8M4)') : n.producer,
      inspector: n.inspector,
      share: `100% from ${harvestPath}`,
    },
    privacy_note:
      view === 'full'
        ? 'You see names because you are a client admin in this workspace. Switch to the buyer view to see what outsiders get.'
        : 'Producer, inspector and buyer identities are replaced with pseudonyms. Location and commodity data stay visible.',
  };
}

const domesticRef = {
  id: 'pv_domestic_1_0',
  slug: 'domestic-movement',
  name: 'Domestic Movement',
  version: '1.0',
};

export const validationRuns: Record<string, ValidationRun> = {
  'AB-2291': {
    id: 'vr_9f2c41e0',
    batch_code: 'AB-2291',
    profile_version: domesticRef,
    status: 'met',
    met: 4,
    total: 4,
    headline: 'AB-2291 meets Domestic Movement',
    summary: 'Every requirement holds across 1 harvest batch, 1 collection lot and 1 graded lot.',
    checked_at: '2026-11-27T15:12:00+01:00',
    snapshot_hash: '9f2c41e0',
    blocking_subject: null,
    requirements: [
      { key: 'origin.exists', title: 'Valid origin reference', scope: 'Every contributing origin', result: 'met', subject: null, fix: null },
      { key: 'actor.verified', title: 'Responsible actor is verified', scope: 'Danjuma Layers Farm (ACT-0031)', result: 'met', subject: 'ACT-0031', fix: null },
      { key: 'harvest.collected_at', title: 'Collection date recorded', scope: 'Harvest batch', result: 'met', subject: null, fix: null },
      { key: 'links.balanced', title: 'Quantities balance across links', scope: 'Every merge, transform and split', result: 'met', subject: null, fix: null },
    ],
  },
  'AB-2360': {
    id: 'vr_1b77d3a9',
    batch_code: 'AB-2360',
    profile_version: domesticRef,
    status: 'gaps',
    met: 2,
    total: 4,
    headline: 'AB-2360 has 2 gaps',
    summary:
      'Both gaps trace back to Rigasa Poultry (H-0414) and the packing of G-0414-A. Fixing them clears all 29 crates from that lot.',
    checked_at: '2026-11-27T16:02:00+01:00',
    snapshot_hash: '1b77d3a9',
    blocking_subject: { kind: 'actor', ref: 'ACT-0047', label: 'Rigasa Poultry' },
    requirements: [
      { key: 'origin.exists', title: 'Valid origin reference', scope: 'Every contributing origin', result: 'met', subject: null, fix: null },
      {
        key: 'actor.verified',
        title: 'Responsible actor is verified',
        scope: 'Rigasa Poultry (ACT-0047)',
        result: 'gap',
        subject: 'ACT-0047',
        fix: 'Verification pending since 20 Nov. Upload ID and confirm phone number.',
      },
      { key: 'harvest.collected_at', title: 'Collection date recorded', scope: 'Harvest batch', result: 'met', subject: null, fix: null },
      {
        key: 'links.balanced',
        title: 'Quantities balance across links',
        scope: 'Every merge, transform and split',
        result: 'gap',
        subject: 'G-0414-A',
        fix: '29 crates packed from a 28-crate lot. Recount, or record a correction event.',
      },
    ],
  },
};

export const lotValidations: LotValidation[] = [
  { lot_code: 'G-0412-A', farm: 'Danjuma Layers Farm', crates: 40, status: 'met', gap_count: 0, gaps_summary: null },
  { lot_code: 'G-0413-A', farm: 'Kakuri Layers', crates: 33, status: 'met', gap_count: 0, gaps_summary: null },
  { lot_code: 'G-0414-A', farm: 'Rigasa Poultry', crates: 29, status: 'gaps', gap_count: 2, gaps_summary: 'Actor not verified · over-count by 1' },
];

function certificateFields(code: string, farm: string, coords: string): DocumentField[] {
  return [
    { label: 'Item', value: 'Eggs, Grade A · 1 crate (30 eggs)' },
    { label: 'Crate code', value: code, mono: true },
    { label: 'Origin', value: `${farm}, Kaduna South` },
    { label: 'Coordinates', value: coords, mono: true },
    { label: 'Responsible actor', value: `${farm} · verified` },
    { label: 'Collected', value: 'Thu 26 Nov 2026' },
    { label: 'Handled by', value: 'Agrobays Collection Point, Barnawa' },
    { label: 'Profile', value: 'Domestic Movement v1.0 · 4 of 4 met' },
  ];
}

function certificate(
  seq: number,
  code: string,
  farm: string,
  coords: string,
  lineage: string[],
  hash: string,
): TraceDocument {
  return {
    id: `doc_${seq}`,
    number: `DMC-2026-000${seq}`,
    type: 'movement_certificate',
    type_label: 'Movement certificate',
    batch_code: code,
    issued_at: '2026-11-27T15:14:00+01:00',
    validation_run_id: 'vr_9f2c41e0',
    profile_version: { ...domesticRef, met: 4, total: 4 },
    content_hash: hash,
    verify_path: `/c/${code}`,
    fields: certificateFields(code, farm, coords),
    lineage,
    downloads: {
      pdf: `/documents/doc_${seq}/download?format=pdf`,
      json: `/documents/doc_${seq}/download?format=json`,
    },
  };
}

export const documents: TraceDocument[] = [
  certificate(814, 'AB-2291', 'Danjuma Layers Farm', '10.4740, 7.4180', ['H-0412', 'AG-0188', 'G-0412-A', 'AB-2291'], '4be1c07d9a90c'),
  certificate(815, 'AB-2301', 'Danjuma Layers Farm', '10.4740, 7.4180', ['H-0412', 'AG-0188', 'G-0412-A', 'AB-2301'], '71ac2e4b1d03f'),
  certificate(816, 'AB-2330', 'Kakuri Layers', '10.4682, 7.4306', ['H-0413', 'AG-0188', 'G-0413-A', 'AB-2330'], 'c3d9e0118f5b2'),
];

export const profiles: Profile[] = [
  {
    slug: 'domestic-movement',
    name: 'Domestic Movement',
    status: 'enabled',
    status_label: 'Enabled',
    version_label: 'v1.0 · published 1 Dec 2026',
    description: 'Who produced it and where. Output is a movement certificate.',
    latest_version_id: 'pv_domestic_1_0',
  },
  {
    slug: 'eu-deforestation',
    name: 'EU Deforestation-focused',
    status: 'planned',
    status_label: 'Phase 3',
    version_label: 'Not yet built',
    description: 'Plot geolocation, production date, legality evidence. Not relevant to eggs.',
    latest_version_id: null,
  },
  {
    slug: 'us-food-safety',
    name: 'US Food-safety-focused',
    status: 'planned',
    status_label: 'Phase 3',
    version_label: 'Not yet built',
    description: 'Lot codes and key data captured at each tracking event.',
    latest_version_id: null,
  },
];

export const profileVersions: ProfileVersion[] = [
  {
    ...domesticRef,
    status: 'published',
    published_at: '2026-12-01T09:00:00+01:00',
    locked: true,
    contract: {
      identity: 'Domestic sale within Nigeria. No regulator.',
      minimum_data:
        'Origin and verified actor on every batch; collection date. No precision threshold.',
      rules: ['every(origin).exists', 'every(actor).verified', 'harvest.collected_at', 'links.balanced'],
      output: 'PDF certificate plus a JSON package with a content hash.',
      submission: 'None. The record itself is the output.',
    },
  },
];

export const dictionary: DictionaryKey[] = [
  { key: 'harvest.collected_at', label: 'Collection date', value_type: 'datetime', owner: 'core' },
  { key: 'egg.grade', label: 'Egg grade', value_type: 'enum', owner: 'tenant' },
  { key: 'egg.cracked_count', label: 'Cracked eggs', value_type: 'number', owner: 'tenant' },
  { key: 'hygiene.result', label: 'Hygiene result', value_type: 'enum', owner: 'tenant' },
  { key: 'hygiene.inspector', label: 'Hygiene inspector', value_type: 'string', owner: 'tenant' },
  { key: 'storage.temperature_c', label: 'Storage temperature', value_type: 'number', owner: 'tenant' },
  { key: 'flock.id', label: 'Flock', value_type: 'string', owner: 'tenant' },
];

export const members: Member[] = [
  { id: 'mem_obi', name: 'Obi', initials: 'OB', devices_label: '2 devices', access_level: 'client_admin', role_label: 'Owner', status: 'active' },
  { id: 'mem_cp', name: 'Collection point staff', initials: 'CP', devices_label: '1 shared phone', access_level: 'client_admin', role_label: 'Field operator', status: 'offline' },
  { id: 'mem_am', name: 'A. Musa', initials: 'AM', devices_label: '1 device', access_level: 'producer', role_label: 'Hygiene inspector', status: 'active' },
  { id: 'mem_dl', name: 'Danjuma Layers Farm', initials: 'DL', devices_label: '1 device', access_level: 'producer', role_label: 'Producer', status: 'active' },
  { id: 'mem_b', name: 'Business buyer B-0042', initials: 'B', devices_label: '1 device', access_level: 'buyer_auditor', role_label: 'Buyer', status: 'active' },
];

export const accessLog: AccessLogEntry[] = [
  { id: 'log_4', summary: 'Public crate page read AB-2291', occurred_at: '2026-11-28T09:14:00+01:00', context_label: 'public view', decision: 'allowed', channel: 'public' },
  { id: 'log_3', summary: 'Buyer B-0042 asked for producer identity', occurred_at: '2026-11-27T16:21:00+01:00', context_label: 'denied', decision: 'denied', channel: 'buyer' },
  { id: 'log_2', summary: 'Buyer B-0042 read genealogy of AB-2291', occurred_at: '2026-11-27T16:20:00+01:00', context_label: 'buyer view', decision: 'allowed', channel: 'buyer' },
  { id: 'log_1', summary: 'Obi generated DMC-2026-000814', occurred_at: '2026-11-27T15:14:00+01:00', context_label: 'client admin', decision: 'allowed', channel: 'admin' },
];

export const publicCrates: Record<string, PublicCrate> = {
  'AB-2291': {
    code: 'AB-2291',
    traced: true,
    facts: [
      { label: 'Farm', value: 'Danjuma Layers' },
      { label: 'Area', value: 'Kaduna South' },
      { label: 'Grade', value: 'A · 30 eggs' },
      { label: 'Collected', value: 'Thu 26 Nov' },
    ],
    journey: [
      { stage: 'harvest', title: 'Collected at the farm', detail: 'Thu 26 Nov, morning', current: false },
      { stage: 'aggregation', title: 'Received at collection point', detail: 'Barnawa, Kaduna · Thu 26 Nov', current: false },
      { stage: 'processing', title: 'Hygiene check passed, graded A', detail: 'Fri 27 Nov', current: false },
      { stage: 'distribution', title: 'Packed and labelled', detail: 'Fri 27 Nov', current: true },
    ],
    privacy_note:
      "The farm's name is shown because the farm agreed to it. Personal details of farmers and buyers are never shown here.",
  },
};
