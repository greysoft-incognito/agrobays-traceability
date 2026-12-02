import type {
  SignupInvite,
  AccessLevel,
  Fact,
  Site,
  CapturedEvent,
  AccessLogEntry,
  AttentionItem,
  ConfigurationEntry,
  ApiActor,
  ApiOrigin,
  Commodity,
  CommodityTemplate,
  DashboardSummary,
  DictionaryKey,
  DocumentField,
  Genealogy,
  GenealogyView,
  LotValidation,
  Member,
  Profile,
  ProfileVersion,
  PublicCrate,
  Submission,
  SubmissionPathway,
  TraceDocument,
  TraceEvent,
  User,
  UsageMonth,
  ValidationRun,
  Workspace,
} from '../types';

/** Sample Eggs@Agrobays workspace used until the API is live. */
export const tenant = {
  id: 'ten_eggs',
  name: 'Eggs@Agrobays',
  slug: 'eggs-agrobays',
  commodity: 'Eggs',
  status: 'active' as const,
  active_profile: 'Domestic Movement',
};

export const users: (User & { password: string })[] = [
  {
    id: 1,
    name: 'Obi',
    email: 'obi@agrobays.test',
    initials: 'OB',
    access_level: 'client_admin',
    tenant,
    platform_admin: true,
    password: 'password',
  },
  {
    id: 2,
    name: 'Business buyer B-0042',
    email: 'buyer@agrobays.test',
    initials: 'B',
    access_level: 'buyer_auditor',
    tenant,
    platform_admin: false,
    password: 'password',
  },
];

export const actors: ApiActor[] = [
  {
    id: 'act_31',
    code: 'ACT-0031',
    type: 'producer',
    roles: ['producer'],
    pseudonym: 'FA-7Q2',
    verification_status: 'verified',
    verified_at: '2026-11-02T09:00:00+01:00',
    discloses_name_publicly: true,
    site_id: 'site_ks',
    site: { id: 'site_ks', code: 'SITE-KS', name: 'Kaduna South' },
    user_id: 31,
    identity: { legal_name: 'Danjuma Layers Farm', phone: '+2348030000031', documents: [] },
    created_at: '2026-11-02T09:00:00+01:00',
    updated_at: '2026-11-02T09:00:00+01:00',
  },
  {
    id: 'act_38',
    code: 'ACT-0038',
    type: 'producer',
    roles: ['producer'],
    pseudonym: 'FA-3K9',
    verification_status: 'verified',
    verified_at: '2026-11-04T09:00:00+01:00',
    discloses_name_publicly: false,
    site_id: 'site_ks',
    site: { id: 'site_ks', code: 'SITE-KS', name: 'Kaduna South' },
    user_id: 38,
    identity: { legal_name: 'Kakuri Layers', phone: '+2348030000038', documents: [] },
    created_at: '2026-11-04T09:00:00+01:00',
    updated_at: '2026-11-04T09:00:00+01:00',
  },
  {
    id: 'act_47',
    code: 'ACT-0047',
    type: 'producer',
    roles: ['producer'],
    pseudonym: 'FA-8M4',
    verification_status: 'unverified',
    verified_at: null,
    discloses_name_publicly: false,
    site_id: 'site_ig',
    site: { id: 'site_ig', code: 'SITE-IG', name: 'Igabi' },
    user_id: null,
    identity: { legal_name: 'Rigasa Poultry', phone: '+2348030000047', documents: [] },
    created_at: '2026-11-20T11:30:00+01:00',
    updated_at: '2026-11-20T11:30:00+01:00',
  },
  {
    id: 'act_02',
    code: 'ACT-0002',
    type: 'aggregator',
    roles: ['aggregator', 'processor', 'distributor'],
    pseudonym: 'CP-1B7',
    verification_status: 'verified',
    verified_at: '2026-10-28T09:00:00+01:00',
    discloses_name_publicly: false,
    site_id: 'site_bw',
    site: { id: 'site_bw', code: 'SITE-BW', name: 'Barnawa' },
    user_id: 3,
    identity: { legal_name: 'Agrobays Collection Point', phone: null, documents: [] },
    created_at: '2026-10-28T09:00:00+01:00',
    updated_at: '2026-10-28T09:00:00+01:00',
  },
  {
    id: 'act_09',
    code: 'ACT-0009',
    type: 'agent',
    roles: ['agent'],
    pseudonym: 'ACT-2B5',
    verification_status: 'verified',
    verified_at: '2026-10-30T09:00:00+01:00',
    discloses_name_publicly: false,
    site_id: null,
    site: null,
    user_id: null,
    identity: { legal_name: 'A. Musa', phone: '+2348030000009', documents: [] },
    created_at: '2026-10-30T09:00:00+01:00',
    updated_at: '2026-10-30T09:00:00+01:00',
  },
  {
    id: 'act_112',
    code: 'ACT-0112',
    type: 'buyer',
    roles: ['buyer'],
    pseudonym: 'B-0042',
    verification_status: 'verified',
    verified_at: '2026-11-10T09:00:00+01:00',
    discloses_name_publicly: false,
    site_id: null,
    site: null,
    user_id: 2,
    identity: { legal_name: 'Business buyer B-0042', phone: null, documents: [] },
    created_at: '2026-11-10T09:00:00+01:00',
    updated_at: '2026-11-10T09:00:00+01:00',
  },
];

export const origins: ApiOrigin[] = [
  {
    id: 'org_21',
    code: 'ORG-0021',
    name: 'Danjuma Layers Farm',
    kind: 'facility',
    actor_id: 'act_31',
    site_id: null,
    geometry: { type: 'Point', coordinates: [7.418012, 10.474031] },
    accuracy_m: 6,
    capture_method: 'gps',
    area_ha: null,
    created_at: '2026-11-01T09:00:00+01:00',
  },
  {
    id: 'org_24',
    code: 'ORG-0024',
    name: 'Kakuri Layers',
    kind: 'facility',
    actor_id: 'act_38',
    site_id: null,
    geometry: { type: 'Point', coordinates: [7.430551, 10.468212] },
    accuracy_m: 9,
    capture_method: 'gps',
    area_ha: null,
    created_at: '2026-11-01T09:00:00+01:00',
  },
  {
    id: 'org_29',
    code: 'ORG-0029',
    name: 'Rigasa Poultry',
    kind: 'facility',
    actor_id: 'act_47',
    site_id: null,
    geometry: { type: 'Point', coordinates: [7.3654, 10.5531] },
    accuracy_m: 40,
    capture_method: 'gps',
    area_ha: null,
    created_at: '2026-11-01T09:00:00+01:00',
  },
  {
    id: 'org_03',
    code: 'ORG-0003',
    name: 'Agrobays Collection Point',
    kind: 'facility',
    actor_id: 'act_02',
    site_id: null,
    geometry: { type: 'Point', coordinates: [7.4462, 10.4881] },
    accuracy_m: null,
    capture_method: 'imported',
    area_ha: null,
    created_at: '2026-11-01T09:00:00+01:00',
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
    status: 'accepted',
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
    status: 'accepted',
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
    status: 'accepted',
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
    status: 'accepted',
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
      link: { screen: 'access', ref: '3' },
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
    summary: 'Collected 42 crates at ORG-0021 as H-0412',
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
      .replace('42 crates at ORG-0021 as H-0412', '30 crates at ORG-0029 as H-0414')
      .replace('40 crates, labels AB-2280 to AB-2319', '29 crates, labels AB-2353 to AB-2381'),
  })),
};

batchEvents['H-0414'] = batchEvents['AB-2360']!.slice(1);
batchEvents['G-0414-A'] = batchEvents['AB-2360']!;

/** Swaps actor names for actor codes, as the API does for members who can't see identities. */
export function withActorCodes(item: AttentionItem): AttentionItem {
  let title = item.title;

  for (const actor of actors) {
    const name = actor.identity?.legal_name;

    if (name) {
      title = title.replaceAll(name, actor.code);
    }
  }

  return { ...item, title };
}

type Names = { farmA: string; farmB: string; farmC: string; producer: string; inspector: string; buyer: string };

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
          share: node.code === harvestPath ? 1 : null,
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
            share: 1,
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
          share: node.code === gradedPath ? 1 : null,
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
            share: 1,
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
            share: null,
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
            occurred_at: '2026-11-28T09:00:00+01:00',
            custody_model: null,
            on_path: false,
            selected: false,
            share: null,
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
    snapshot_hash: '9f2c41e0fba6c75a956eb9407aebb5f902afb83f8e97a1d71a4492e0f47ea71f',
    blocking_subject: null,
    requirements: [
      { key: 'origin.exists', title: 'Valid origin reference', scope: 'Every contributing origin', result: 'met', subject: null, fix: null, gap_label: null },
      { key: 'actor.verified', title: 'Responsible actor is verified', scope: 'Danjuma Layers Farm (ACT-0031)', result: 'met', subject: 'ACT-0031', fix: null, gap_label: null },
      { key: 'harvest.collected_at', title: 'Collection date recorded', scope: 'Harvest batch', result: 'met', subject: null, fix: null, gap_label: null },
      { key: 'links.balanced', title: 'Quantities balance across links', scope: 'Every merge, transform and split', result: 'met', subject: null, fix: null, gap_label: null },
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
    snapshot_hash: '1b77d3a9dd983408077446fc6fa764092c9f7ce6fb3d7df7ce2208a7db1259f7',
    blocking_subject: { kind: 'actor', ref: 'ACT-0047', label: 'Rigasa Poultry' },
    requirements: [
      { key: 'origin.exists', title: 'Valid origin reference', scope: 'Every contributing origin', result: 'met', subject: null, fix: null, gap_label: null },
      {
        key: 'actor.verified',
        title: 'Responsible actor is verified',
        scope: 'Rigasa Poultry (ACT-0047)',
        result: 'gap',
        subject: 'ACT-0047',
        fix: 'Verification pending since 20 Nov. Upload ID and confirm phone number.',
        gap_label: 'Actor not verified',
      },
      { key: 'harvest.collected_at', title: 'Collection date recorded', scope: 'Harvest batch', result: 'met', subject: null, fix: null, gap_label: null },
      {
        key: 'links.balanced',
        title: 'Quantities balance across links',
        scope: 'Every merge, transform and split',
        result: 'gap',
        subject: 'G-0414-A',
        fix: '29 crates packed from a 28-crate lot. Recount, or record a correction event.',
        gap_label: 'Over-count by 1',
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
  certificate(814, 'AB-2291', 'Danjuma Layers Farm', '10.4740, 7.4180', ['H-0412', 'AG-0188', 'G-0412-A', 'AB-2291'], '4be1c07d9a90c0a8db2b6eda531d9d6b2d74bead241c903e352aa1a179992ecc'),
  certificate(815, 'AB-2301', 'Danjuma Layers Farm', '10.4740, 7.4180', ['H-0412', 'AG-0188', 'G-0412-A', 'AB-2301'], '71ac2e4b1d03ff501044c251015b5a95e5ca1cfe43edd7512b1f0e0787d00084'),
  certificate(816, 'AB-2330', 'Kakuri Layers', '10.4682, 7.4306', ['H-0413', 'AG-0188', 'G-0413-A', 'AB-2330'], 'c3d9e0118f5b21e4ce3c79bf83ba4f4a1278796e40239bbf23ad205eab696d3d'),
  traceabilityRecords(817, 'G-0412-A', 'e1f0a3c5d29b4e7f8a6c1d0b3e5f7a9c2d4e6f8a0b1c3d5e7f9a2b4c6d8e0f1a'),
  dueDiligencePackage(818, 'CB-0107', 'Ondo cocoa cooperative', '7.250771, 5.205830', '0a4f9e2d7c1b3a5968e7d6c5b4a3928170f6e5d4c3b2a1908f7e6d5c4b3a2918'),
  dueDiligencePackage(819, 'CB-0112', 'Idanre growers', '7.109214, 5.118640', '5d3c2b1a0f9e8d7c6b5a49382716f5e4d3c2b1a09f8e7d6c5b4a39281706f5e4'),
];

/** An EU Deforestation package for a cocoa lot, the kind of document that can be filed with TRACES. */
function dueDiligencePackage(seq: number, code: string, farm: string, coords: string, hash: string): TraceDocument {
  return {
    id: `doc_${seq}`,
    number: `EDD-2026-000${seq}`,
    type: 'due_diligence_package',
    type_label: 'Due-diligence package',
    batch_code: code,
    issued_at: '2026-11-30T11:40:00+01:00',
    validation_run_id: `vr_eudr_${seq}`,
    profile_version: { id: 'pv_eu_deforestation_1_0', slug: 'eu-deforestation', name: 'EU Deforestation', version: '1.0', met: 5, total: 5 },
    content_hash: hash,
    verify_path: `/c/${code}`,
    fields: [
      { label: 'Commodity', value: 'Cocoa beans · HS 1801 · 12,400 kg' },
      { label: 'Lot code', value: code, mono: true },
      { label: 'Producer', value: `${farm}, Ondo State` },
      { label: 'Plot geolocation', value: coords, mono: true },
      { label: 'Country of production', value: 'Nigeria (NG)' },
      { label: 'Deforestation-free', value: 'Evidence on file for every plot' },
      { label: 'Legality', value: 'Declarations from every producer' },
      { label: 'Profile', value: 'EU Deforestation v1.0 · 5 of 5 met' },
    ],
    lineage: [code],
    downloads: {
      pdf: `/documents/doc_${seq}/download?format=pdf`,
      json: `/documents/doc_${seq}/download?format=json`,
      geojson: `/documents/doc_${seq}/download?format=geojson`,
    },
  };
}

export const submissionPathways: SubmissionPathway[] = [
  {
    pathway: 'eu-traces',
    label: 'EU TRACES',
    environments: ['acceptance', 'production'],
    configured: true,
    environment: 'acceptance',
    inputs: ['activity_type', 'country_of_activity', 'border_cross_country', 'description_of_goods', 'net_weight_kg', 'geolocation_confidential', 'comment'],
    updated_at: '2026-11-29T10:05:00+01:00',
  },
];

export const submissions: Submission[] = [
  {
    id: 'sub_0f3a9c21',
    document_id: 'doc_819',
    document_number: 'EDD-2026-000819',
    pathway: 'eu-traces',
    environment: 'acceptance',
    status: 'failed',
    external_id: null,
    reference_number: null,
    verification_number: null,
    detail: 'TRACES refused the request: the authentication key does not match the username.',
    attempts: 1,
    inputs: { activity_type: 'EXPORT', border_cross_country: 'NL' },
    submitted_at: null,
    checked_at: null,
    created_at: '2026-11-30T12:02:00+01:00',
  },
];

/** US Food Safety records for a graded lot: the movement certificate shape plus a CSV download. */
function traceabilityRecords(seq: number, code: string, hash: string): TraceDocument {
  const base = certificate(seq, code, 'Danjuma Layers Farm', '10.4740, 7.4180', ['H-0412', 'AG-0188', code], hash);

  return {
    ...base,
    number: `FTR-2026-000${seq}`,
    type: 'traceability_records',
    type_label: 'Traceability records',
    profile_version: { id: 'pv_us_food_safety_1_0', slug: 'us-food-safety', name: 'US Food Safety', version: '1.0', met: 8, total: 8 },
    downloads: { ...base.downloads, csv: `/documents/doc_${seq}/download?format=csv` },
  };
}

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
    name: 'EU Deforestation',
    status: 'available',
    status_label: 'Available',
    version_label: 'v1.0 · published 1 Dec 2026',
    description: 'Plot geolocation, production date and legality evidence. Output is a GeoJSON due-diligence package.',
    latest_version_id: 'pv_eu_deforestation_1_0',
  },
  {
    slug: 'us-food-safety',
    name: 'US Food Safety',
    status: 'available',
    status_label: 'Available',
    version_label: 'v1.0 · published 1 Dec 2026',
    description: 'Lot codes and key data captured at each tracking event. Output is a sortable records spreadsheet.',
    latest_version_id: 'pv_us_food_safety_1_0',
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
  {
    id: 'pv_eu_deforestation_1_0',
    slug: 'eu-deforestation',
    name: 'EU Deforestation',
    version: '1.0',
    status: 'published',
    published_at: '2026-12-01T10:30:00+01:00',
    locked: true,
    contract: {
      identity: 'Placing on, or export from, the EU market under Regulation (EU) 2023/1115 on deforestation-free products.',
      minimum_data:
        'Relevant commodity; every plot geolocated (point up to 4 ha, polygon above), its country of production, deforestation-free and land-rights evidence; a legality declaration from every producer; production dates after 31 Dec 2020.',
      rules: ['commodity.in_scope', 'origin.exists', 'plot.geolocation', 'plot.deforestation_free', 'actor.legality_declaration'],
      output: 'GeoJSON FeatureCollection of the plots with the due-diligence statement data, plus a PDF summary and a JSON package with a content hash.',
      submission: 'Generate-only. The operator submits the due-diligence statement with this GeoJSON in the EU Information System.',
      sources: {
        'commodity.in_scope': 'Art. 1(1), Art. 2(1) and Annex I: cattle, cocoa, coffee, oil palm, rubber, soya and wood.',
        'origin.exists': 'Art. 9(1)(d): geolocation of all plots of land where the commodity was produced.',
        'plot.geolocation': 'Art. 2(28): a point with at least six decimal digits, or a polygon for plots of more than four hectares.',
        'plot.deforestation_free': 'Art. 3(a) and Art. 2(13): produced on land not subject to deforestation after 31 December 2020.',
        'actor.legality_declaration': 'Art. 3(b), Art. 2(40) and Art. 9(1)(h): produced in accordance with the relevant legislation.',
      },
      advisor_review: [
        'Plot size threshold: a plot of exactly 4 ha passes with a point.',
        'Evidence: whether an attached file is sufficient (satellite analysis, title, permit) is a judgement this profile does not make.',
        'Risk assessment and mitigation (Art. 10 and 11) are not performed. The package supports them; it does not replace them.',
      ],
    },
  },
  {
    id: 'pv_us_food_safety_1_0',
    slug: 'us-food-safety',
    name: 'US Food Safety',
    version: '1.0',
    status: 'published',
    published_at: '2026-12-01T10:30:00+01:00',
    locked: true,
    contract: {
      identity: 'Foods on the FDA Food Traceability List sold into the US, under 21 CFR Part 1 Subpart S (FSMA section 204).',
      minimum_data:
        'One traceability lot code with its source location; key data elements at harvesting, receiving, initial packing and shipping, including a location description for every place.',
      rules: ['food.on_traceability_list', 'origin.exists', 'tlc.assigned', 'kde.harvesting', 'kde.shipping'],
      output: 'Electronic sortable spreadsheet (CSV) of the traceability records for the lot, plus a PDF summary and a JSON package with a content hash.',
      submission: 'None proactively. Records are kept and produced to FDA within 24 hours of a request.',
      sources: {
        'food.on_traceability_list': '21 CFR 1.1300: the rule applies to foods on the Food Traceability List.',
        'origin.exists': '21 CFR 1.1325(a): location description of the farm where the food was harvested.',
        'tlc.assigned': '21 CFR 1.1320: a traceability lot code is assigned at initial packing, with its TLC source.',
        'kde.harvesting': '21 CFR 1.1325(a): commodity, quantity and unit, farm location, harvest date.',
        'kde.shipping': '21 CFR 1.1340: TLC, quantity and unit, ship-from location, recipient, date shipped.',
      },
      advisor_review: [
        'Compliance date: FDA extended the compliance date to 20 July 2028. Confirm the date and any later changes.',
        'Grading is treated as initial packing, where the TLC is assigned.',
        'Exemptions (for example small shell egg producers, 21 CFR 1.1305) are not assessed.',
      ],
    },
  },
];

export const dictionary: DictionaryKey[] = [
  { key: 'harvest.collected_at', label: 'Collection date', value_type: 'date', owner: 'core', group: 'Harvest', unit: null, options: [], subjects: ['batch'], help: null },
  { key: 'egg.grade', label: 'Egg grade', value_type: 'enum', owner: 'core', group: 'Grading', unit: null, options: ['A', 'B', 'reject'], subjects: ['batch'], help: null },
  { key: 'egg.cracked_count', label: 'Cracked eggs', value_type: 'number', owner: 'core', group: 'Grading', unit: null, options: [], subjects: ['batch'], help: null },
  { key: 'hygiene.result', label: 'Hygiene result', value_type: 'enum', owner: 'core', group: 'Hygiene', unit: null, options: ['pass', 'fail'], subjects: ['batch'], help: null },
  { key: 'hygiene.inspector', label: 'Hygiene inspector', value_type: 'string', owner: 'core', group: 'Hygiene', unit: null, options: [], subjects: ['batch'], help: null },
  { key: 'storage.temperature_c', label: 'Storage temperature', value_type: 'number', owner: 'core', group: 'Storage', unit: '°C', options: [], subjects: ['batch'], help: null },
  { key: 'flock.id', label: 'Flock', value_type: 'string', owner: 'core', group: 'Production', unit: null, options: [], subjects: ['batch'], help: null },
  { key: 'eudr.plot_area_ha', label: 'Plot area', value_type: 'number', owner: 'eu-deforestation', group: 'EU Deforestation', unit: 'ha', options: [], subjects: ['origin'], help: 'Read by the EU Deforestation profile.' },
  { key: 'egg.grade', label: 'Egg grade', value_type: 'enum', owner: 'tenant', group: 'Grading', unit: null, options: ['A', 'B', 'reject'], subjects: ['batch'], help: null },
  { key: 'egg.cracked_count', label: 'Cracked eggs', value_type: 'number', owner: 'tenant', group: 'Grading', unit: null, options: [], subjects: ['batch'], help: null },
  { key: 'hygiene.result', label: 'Hygiene result', value_type: 'enum', owner: 'tenant', group: 'Hygiene', unit: null, options: ['pass', 'fail'], subjects: ['batch'], help: null },
  { key: 'hygiene.inspector', label: 'Hygiene inspector', value_type: 'string', owner: 'tenant', group: 'Hygiene', unit: null, options: [], subjects: ['batch'], help: null },
  { key: 'storage.temperature_c', label: 'Storage temperature', value_type: 'number', owner: 'tenant', group: 'Storage', unit: '°C', options: [], subjects: ['batch'], help: null },
  { key: 'flock.id', label: 'Flock', value_type: 'string', owner: 'tenant', group: 'Production', unit: null, options: [], subjects: ['batch'], help: null },
  { key: 'farm.flock_size', label: 'Flock size', value_type: 'integer', owner: 'tenant', group: 'Farm', unit: 'birds', options: [], subjects: ['actor', 'site'], help: 'Laying birds on the farm today.' },
  { key: 'farm.housing', label: 'Housing system', value_type: 'enum', owner: 'tenant', group: 'Farm', unit: null, options: ['battery cage', 'deep litter', 'free range'], subjects: ['actor', 'site'], help: null },
  { key: 'farm.vet_registered', label: 'Registered with a vet', value_type: 'boolean', owner: 'tenant', group: 'Farm', unit: null, options: [], subjects: ['actor'], help: null },
  { key: 'actor.cooperative', label: 'Cooperative', value_type: 'string', owner: 'tenant', group: 'Membership', unit: null, options: [], subjects: ['actor'], help: null },
  { key: 'actor.last_audit_on', label: 'Last farm audit', value_type: 'date', owner: 'tenant', group: 'Membership', unit: null, options: [], subjects: ['actor'], help: null },
];

export const sites: Site[] = [
  { id: 'site_bw', code: 'SITE-BW', name: 'Barnawa', kind: 'collection_point' },
  { id: 'site_ig', code: 'SITE-IG', name: 'Igabi', kind: 'farm' },
  { id: 'site_ks', code: 'SITE-KS', name: 'Kaduna South', kind: 'farm' },
  { id: 'site_cr', code: 'SITE-CR', name: 'Kawo cold room', kind: 'cold_room' },
];

export const facts: Fact[] = [
  { id: 'fact_1', subject_type: 'actor', subject_id: 'act_31', key: 'farm.flock_size', value: 1200, unit: 'birds', evidence_id: null, recorded_by: 1, event_id: null, recorded_at: '2026-11-02T09:10:00+01:00' },
  { id: 'fact_2', subject_type: 'actor', subject_id: 'act_31', key: 'farm.housing', value: 'deep litter', unit: null, evidence_id: null, recorded_by: 1, event_id: null, recorded_at: '2026-11-02T09:11:00+01:00' },
];

export const accessLevels: AccessLevel[] = ['producer', 'client_admin', 'buyer_auditor', 'operator'];

export const roleLabels: Record<AccessLevel, string> = {
  producer: 'Producer',
  client_admin: 'Client admin',
  buyer_auditor: 'Buyer or auditor',
  operator: 'Operator',
};

export const members: Member[] = [
  { id: '1', name: 'Obi', initials: 'OB', email: 'obi@agrobays.test', phone: null, last_seen_at: '2026-11-28T09:30:00+01:00', devices_label: '2 devices', access_level: 'client_admin', role_label: 'Owner', status: 'active' },
  { id: '3', name: 'Collection point staff', initials: 'CP', email: 'collection@agrobays.test', phone: '+2348030000003', last_seen_at: '2026-11-27T16:40:00+01:00', devices_label: '1 shared phone', access_level: 'client_admin', role_label: 'Field operator', status: 'offline' },
  { id: '9', name: 'A. Musa', initials: 'AM', email: 'musa@agrobays.test', phone: '+2348030000009', last_seen_at: '2026-11-28T08:10:00+01:00', devices_label: '1 device', access_level: 'producer', role_label: 'Hygiene inspector', status: 'active' },
  { id: '31', name: 'Danjuma Layers Farm', initials: 'DL', email: 'danjuma@agrobays.test', phone: '+2348030000031', last_seen_at: '2026-11-28T07:45:00+01:00', devices_label: '1 device', access_level: 'producer', role_label: 'Producer', status: 'active' },
  { id: '2', name: 'Business buyer B-0042', initials: 'B', email: 'buyer@agrobays.test', phone: null, last_seen_at: '2026-11-27T16:21:00+01:00', devices_label: '1 device', access_level: 'buyer_auditor', role_label: 'Buyer', status: 'active' },
];

export const accessLog: AccessLogEntry[] = [
  { id: 'log_4', summary: 'Public crate page read AB-2291', action: 'crate.public_read', subject_ref: 'AB-2291', occurred_at: '2026-11-28T09:14:00+01:00', context_label: 'public view', decision: 'allowed', channel: 'public' },
  { id: 'log_3', summary: 'Buyer B-0042 asked for producer identity', action: 'identity.read', subject_ref: 'ACT-0031', occurred_at: '2026-11-27T16:21:00+01:00', context_label: 'denied', decision: 'denied', channel: 'buyer' },
  { id: 'log_2', summary: 'Buyer B-0042 read genealogy of AB-2291', action: 'genealogy.read', subject_ref: 'AB-2291', occurred_at: '2026-11-27T16:20:00+01:00', context_label: 'buyer view', decision: 'allowed', channel: 'buyer' },
  { id: 'log_1', summary: 'Obi added Business buyer B-0042 as a buyer', action: 'member.added', subject_ref: null, occurred_at: '2026-11-27T15:14:00+01:00', context_label: 'client admin', decision: 'allowed', channel: 'admin' },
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

export const configurations: ConfigurationEntry[] = [
  {
    id: 1,
    key: 'app_name',
    title: 'App Name',
    type: 'text',
    group: 'main',
    value: 'Agrobays Traceability',
    hint: '',
    max: null,
    choices: [],
  },
  {
    id: 2,
    key: 'app_email',
    title: 'App Email',
    type: 'email',
    group: 'main',
    value: 'support@agrobays.test',
    hint: '',
    max: null,
    choices: [],
  },
  {
    id: 3,
    key: 'verify_email',
    title: 'Verify Email',
    type: 'boolean',
    group: 'access',
    value: false,
    hint: 'Whether to enforce user email verification',
    max: null,
    choices: [],
  },
  {
    id: 4,
    key: 'verify_phone',
    title: 'Verify Phone',
    type: 'boolean',
    group: 'access',
    value: false,
    hint: 'Whether to enforce user phone number verification',
    max: null,
    choices: [],
  },
  {
    id: 5,
    key: 'token_lifespan',
    title: 'Token Lifespan',
    type: 'number',
    group: 'access',
    value: 300,
    hint: 'How long tokens should live (secs.)',
    max: null,
    choices: [],
  },
  {
    id: 7,
    key: 'field_download_limit',
    title: 'Field download limit',
    type: 'number',
    group: 'limits',
    value: 500,
    hint: 'Most origins, and most batches, a field device downloads at a time.',
    max: 5000,
    choices: [],
  },
  {
    id: 8,
    key: 'query_timeout',
    title: 'Query timeout',
    type: 'number',
    group: 'limits',
    value: 30,
    hint: 'Seconds a database query may run for an app request before it is stopped. 0 turns the limit off.',
    max: 300,
    choices: [],
  },
  {
    id: 6,
    key: 'registration_open',
    title: 'Open sign-ups',
    type: 'boolean',
    group: 'access',
    value: false,
    hint: 'When off, nobody can create an account on their own. Workspace admins still add members.',
    max: null,
    choices: [],
  },
  {
    id: 9,
    key: 'ops_alert_emails',
    title: 'Alert emails',
    type: 'string',
    group: 'operations',
    value: null,
    hint: 'Comma-separated addresses that get an email when the hourly operations check finds a problem.',
    max: null,
    choices: [],
  },
  {
    id: 10,
    key: 'ops_alert_phones',
    title: 'Alert phone numbers',
    type: 'string',
    group: 'operations',
    value: null,
    hint: 'Comma-separated numbers, with country code, that get an SMS for the same problems.',
    max: null,
    choices: [],
  },
  {
    id: 11,
    key: 'billing_device_rate',
    title: 'Price per active device',
    type: 'number',
    group: 'billing',
    value: null,
    hint: 'Charged for each field device that synced at least once in a month. Leave empty to only count devices.',
    max: null,
    choices: [],
  },
  {
    id: 12,
    key: 'billing_currency',
    title: 'Billing currency',
    type: 'string',
    group: 'billing',
    value: 'NGN',
    hint: 'Three-letter currency code for monthly statements.',
    max: null,
    choices: [],
  },
];

export const commodityTemplates: CommodityTemplate[] = [
  { key: 'eggs', name: 'Table eggs', unit: 'crate', dictionary_keys: '18' },
  { key: 'maize', name: 'Maize', unit: 'kg', dictionary_keys: '14' },
];

export const workspaces: Workspace[] = [
  {
    id: '0193a1c2-0000-7000-8000-000000000001',
    name: 'Eggs@Agrobays',
    slug: 'eggs-agrobays',
    status: 'active',
    commodity: 'eggs',
    active_profile: 'domestic-movement',
    enabled_profiles: ['domestic-movement'],
    public_lookup: true,
    created_at: '2026-11-01T09:00:00+01:00',
  },
  {
    id: '0193a1c2-0000-7000-8000-000000000002',
    name: 'Kano Grain Aggregators',
    slug: 'kano-grain',
    status: 'active',
    commodity: 'maize',
    active_profile: 'eu-deforestation',
    enabled_profiles: ['eu-deforestation', 'domestic-movement'],
    public_lookup: false,
    created_at: '2026-11-20T11:30:00+01:00',
  },
  {
    id: '0193a1c2-0000-7000-8000-000000000003',
    name: 'Plateau Layers Pilot',
    slug: 'plateau-layers',
    status: 'suspended',
    commodity: 'eggs',
    active_profile: 'domestic-movement',
    enabled_profiles: ['domestic-movement'],
    public_lookup: false,
    created_at: '2026-10-05T08:15:00+01:00',
  },
];

export const commodities: Commodity[] = [
  {
    key: 'eggs',
    name: 'Table eggs',
    unit: 'crate',
    pieces_per_unit: 30,
    piece_name: 'egg',
    grades: ['A', 'B', 'reject'],
    stages: ['origin', 'production', 'harvest', 'aggregation', 'storage', 'processing', 'distribution', 'buyer'],
  },
];

const month = (first: string, devices: number, closed: boolean): UsageMonth => ({
  month: first,
  active_devices: devices,
  closed,
  rate: '1500.00',
  currency: 'NGN',
  amount: (devices * 1500).toFixed(2),
  closed_at: closed ? `${first.slice(0, 8)}28T23:59:00+01:00` : null,
});

/** Eggs@Agrobays: the month in progress first, then closed months, newest first. */
export const usage: UsageMonth[] = [
  month('2026-12-01', 14, false),
  month('2026-11-01', 12, true),
  month('2026-10-01', 9, true),
  month('2026-09-01', 6, true),
];

/** Every workspace's usage for a month, keyed by YYYY-MM. */
export const usageByMonth: Record<string, { workspace: string; devices: number; closed: boolean }[]> = {
  '2026-12': [
    { workspace: '0193a1c2-0000-7000-8000-000000000001', devices: 14, closed: false },
    { workspace: '0193a1c2-0000-7000-8000-000000000002', devices: 22, closed: false },
    { workspace: '0193a1c2-0000-7000-8000-000000000003', devices: 0, closed: false },
  ],
  '2026-11': [
    { workspace: '0193a1c2-0000-7000-8000-000000000001', devices: 12, closed: true },
    { workspace: '0193a1c2-0000-7000-8000-000000000002', devices: 17, closed: true },
    { workspace: '0193a1c2-0000-7000-8000-000000000003', devices: 4, closed: true },
  ],
};

/** Captured events, three of them flagged by the quantity checks. */
export const events: CapturedEvent[] = [
  {
    id: '0193f1a2-6c00-7a10-9a3e-2a1b5c7d0001',
    type: 'crates.packed',
    stage: 'processing',
    schema_version: 1,
    summary: 'Packed 14 crates from G-0412-B',
    status: 'flagged',
    flags: [
      { flag: 'over_allocated', detail: 'Takes 14 crate from G-0412-B, which has 12 left.' },
    ],
    actor_id: 3,
    device_id: 'dev_cp_01',
    site_id: 'SITE-BRN',
    occurred_at: '2026-11-28T08:42:00+01:00',
    recorded_at: '2026-11-28T08:47:00+01:00',
    supersedes: null,
    superseded_by: null,
    payload: {
      input: { batch_code: 'G-0412-B', quantity: { quantity: 14, unit: 'crate' } },
      crates: [
        { code: 'AB-2360', quantity: { quantity: 7, unit: 'crate' } },
        { code: 'AB-2361', quantity: { quantity: 7, unit: 'crate' } },
      ],
    },
  },
  {
    id: '0193f1a2-6c00-7a10-9a3e-2a1b5c7d0002',
    type: 'lot.received',
    stage: 'aggregation',
    schema_version: 1,
    summary: 'Received AG-0191 from 2 harvests',
    status: 'flagged',
    flags: [
      { flag: 'quantity_mismatch', detail: 'H-0415 was collected as 38 crate but 40 crate were received.' },
      { flag: 'unit_mismatch', detail: 'H-0416 is counted in crate, not tray.' },
    ],
    actor_id: 3,
    device_id: 'dev_cp_01',
    site_id: 'SITE-BRN',
    occurred_at: '2026-11-27T16:05:00+01:00',
    recorded_at: '2026-11-27T16:30:00+01:00',
    supersedes: null,
    superseded_by: null,
    payload: {
      lot_code: 'AG-0191',
      inputs: [
        { batch_code: 'H-0415', quantity: { quantity: 40, unit: 'crate' } },
        { batch_code: 'H-0416', quantity: { quantity: 25, unit: 'tray' } },
      ],
      custody_model: 'segregated',
      facts: [],
    },
  },
  {
    id: '0193f1a2-6c00-7a10-9a3e-2a1b5c7d0003',
    type: 'dispatch.sent',
    stage: 'distribution',
    schema_version: 1,
    summary: 'Dispatched DS-0057 with 2 crates',
    status: 'flagged',
    flags: [{ flag: 'already_dispatched', detail: 'AB-2291 already left on DS-0055.' }],
    actor_id: 3,
    device_id: 'dev_cp_02',
    site_id: 'SITE-BRN',
    occurred_at: '2026-11-27T11:20:00+01:00',
    recorded_at: '2026-11-27T11:21:00+01:00',
    supersedes: null,
    superseded_by: null,
    payload: {
      dispatch_code: 'DS-0057',
      crate_codes: ['AB-2291', 'AB-2292'],
      vehicle_ref: 'VAN-02',
      destination: { buyer_ref: 'BUY-0042', address: 'Kawo market, Kaduna' },
    },
  },
  {
    id: '0193f1a2-6c00-7a10-9a3e-2a1b5c7d0004',
    type: 'harvest.collected',
    stage: 'harvest',
    schema_version: 1,
    summary: 'Collected 38 crates at ORG-0031',
    status: 'accepted',
    flags: [],
    actor_id: 31,
    device_id: 'dev_fa_31',
    site_id: 'SITE-KS',
    occurred_at: '2026-11-26T07:10:00+01:00',
    recorded_at: '2026-11-26T07:40:00+01:00',
    supersedes: null,
    superseded_by: null,
    payload: {
      batch_code: 'H-0415',
      origin_code: 'ORG-0031',
      commodity: 'eggs',
      quantity: { quantity: 38, unit: 'crate' },
      collected_on: '2026-11-26',
      facts: [],
    },
  },
];

/** A small packing photo (PNG, base64) attached to the first flagged event. */
export const samplePhoto = {
  id: '0193f1a2-7000-7a10-9a3e-2a1b5c7d0901',
  event_id: '0193f1a2-6c00-7a10-9a3e-2a1b5c7d0001',
  name: 'packing-line.png',
  base64: 'iVBORw0KGgoAAAANSUhEUgAAAUAAAADwCAIAAAD+Tyo8AAAIUklEQVR42u3dMY4jRRjFcS9MwhWIkYjJyUgIOQQX4CRcgEMQkpCRb4xERIC4ARESwUhoNNu2a3pd7lfPv3+2PbWaev19z1Vt+029+/vP9ycAa/KJWwAwMAAGBsDAAAMDYGAADAyAgQEGBsDAABgYYGAADAyAgQEwMMDAABgYAAMDYGCAgQEwMAAGBhgYAAMDYGAADAwwMAAGBsDAAE6n0+npnr/sy2+/S9P/+y8/7/uPf3z2U5qWL/75npamHhvh3X2OFw28rbtvcWC77279Ji1NPZa1hQ6/s2+aYXjHv2mGTVqaeizLwPl3dnye+R0/Ps8mLU09lmXgVe7syGxX6fiR2TZpaeqx0C00gElMfBNr5MXmr99+ffnPz7/+5tjx595sGFmyvvr0h5f/fP/vj8eOP515E6hJS1OPrbcCv1K+eeWe4z+GVx25eeWe42np67EsA5/TedT123b8sddp6euxLAMf+yp42/t77Op0275v0tLUY1kGHtH2cszs8fM6/sMxs8fT0tdjuc/AABgYYGAADAyg3MAjn3S/HDN7/Mcw8g2El2Nmj6elr8cSV+DL2j786ezx8/r+w5/OHk9LX48lbqHPKTzq+oy+P+o6LX09lvgMfP9XwXl39v6r04yO79PS1GObHBxmCGR3mCGQ3WGGVbQ09dh6KzAABgYel6djf31gVnM3gRlaWsp6LGsFlgeeN56Wvh7LMrA88LzrtPT1WJaB5YHnjaelr8eyDCwPPG88LX09lvsMDICBAQYGwMAAyg0sDzxvPC19PZa4AssDzxtPS1+PJW6h5YHnXaelr8cSn4HlgeeNp6WvxzaRB36NPPBCWuSBvQsNLAwDAwsjD3wz5IEztcgD3+nOnuSBbzeelr4eyzKwPPC867T09ViWgeWB542npa/HsgwsDzxvPC19PZb7DAyAgQEGBsDAAMoNLA88bzwtfT2WuALLA88bT0tfjx1j4MuRi8ys5rk5b0ZhrnbesRnac3Nu0tLUY+s9A8sDzxtPS1+PbTIxD/zMQonNqy+NCyVpLy+zZVqaeixuBb75jA+c59VOWqXjy7Q09VjiFjr//o7PML/vx2fYpKWpx7K20OFbnd23NXALutuQTVqaeizOwADW20IDYGAADAwwMAAGBsDAwKNy178L7bPTTC0+n8+sywh3+hw4/Ju3b7rFTVrCv0X8Jhs31SVrC53/vfnxGTZpyc8AjM+wqS5ZBl4l9TIyzyYtqyR4RubZVJcsA691kuXl2TZpWetUzsuzbapL6BYawCQmvok18mITeAre7kOxV9EysvwGnui3++D1Veqy3grsRL9MLU6NzKxLloGd6JepxamRmXXJMrAT/TK1ODUysy5ZBnaiX6YWp0Zm1iX3GRgAAwMMDICBAZQb2Il+mVqcGplZl8QV2Il+mVqcGplZl8QtdOYpeLRknuinLonPwE70y9Ti1MjMumxycJghkN1hhlW0rJUl/J/dYYZV6rLeCgyAgYHH5enYXx+Y1aTlFJkHVpe4FVgeOFOLPHBmXbIMLA+cqUUeOLMuWQaWB87UIg+cWZcsA8sDZ2qRB86sS+4zMAAGBhgYAAMDKDewPHCmFnngzLokrsDywJla5IEz65K4hZYHztQiD5xZl8RnYHngTC3ywJl12UQe+DXywJnIA8etwAAYGHhc5IFp2UAeOLMuWSuwPHCmFnngzLpkGVgeOFOLPHBmXbIMLA+cqUUeOLMuWQaWB87UIg+cWZfcZ2AADAwwMAAGBlBuYHngTC3ywJl1SVyB5YEztcgDZ9blGANfjlxkZjXPzblJy2as56qLjs0Dn5tzU13WewaWB87UIg+cWZdNJuaBn1kosXn1pbFJy0Kp4MtbhrK6xK3AN5/xgfNs0nLVFau4t6wuiVvo/Ps7PsMmLfkeHp9hU12yttDhW53dt7VJS+B2eveLS1Nd4gwMYL0tNAAGBsDAAAMDYGAADAw8Knf9u9A+O52Kz05PPgd+HOvuvsXh3yJ+k42b6tKkJWsLnf9d8/EZ5mcAxmfYVJcmLVkGXiUpMjLPVRI8I/NsqkuTliwDr3X64+XZrnUq5+XZNtWlSUvoFhrAJA4+4Dvw5Ljdh2IHnui3+1DsVerSpGW9FdiJfvPGq0ufliwDO9Fv3nV16dOSZWAn+s0bry59WrIM7ES/eePVpU9L7jMwAAYGGBgAAwMoN7AT/eaNV5c+LYkrsBP95o1Xlz4tiVvozJPjbuvhY0/0U5cmLYnPwE70mzdeXfq0bHJwmCGQ3WGGQHaHGVapS5OW9VZgAAwMPC5Px/76wKzmbgLzwOpSpiVrBZYHnjdeXfq0ZBlYHnjedXXp05JlYHngeePVpU9LloHlgeeNV5c+LbnPwAAYGGBgAAwMoNzA8sDzxqtLn5bEFVgeeN54denTkriFlgeed11d+rQkPgPLA88bry59WjaRB36NPPBCdZEH9i40sDAMDCyMPPDNkAfOrIs88J3u7Eke+Hbj1aVPS5aB5YHnXVeXPi1ZBpYHnjdeXfq0ZBlYHnjeeHXp05L7DAyAgQEGBsDAAMoNLA88b7y69GlJXIHlgeeNV5c+LccY+HLkIjOreW7Om7Geqy46Ng98bs5NdWnSst4zsDzwvPHq0qdlk4l54GcWSmxefWlcKBV8ectQVpcmLXEr8M1nfOA8r7piFfeW1aVJS+IWOv/+js8w38PjM2yqS5OWrC10+FZn920N3E7vfnFpqkuTljgDA1hvCw2AgQEwMMDAABgYAAMDDAyAgQEwMAAGBhgYAAMDYGAADAwwMAAGBsDAAAMDYGAADAyAgQEGBsDAABgYAAMDDAyAgQEwMMDAABgYwEz+A85xc8a/bP7/AAAAAElFTkSuQmCC',
};


const kano = { id: '0193a1c2-0000-7000-8000-000000000002', name: 'Kano Grain Aggregators' };
const eggs = { id: '0193a1c2-0000-7000-8000-000000000001', name: 'Eggs@Agrobays' };

export const signupInvites: SignupInvite[] = [
  ['amina.yusuf@kanograin.ng', 'active', kano, 'operator', '2026-12-01T10:12:00+01:00'],
  ['bala.musa@kanograin.ng', 'used', kano, 'producer', '2026-11-28T15:40:00+01:00'],
  ['chioma.eze@freshfarms.ng', 'active', null, null, '2026-11-27T09:05:00+01:00'],
  ['dayo.adeyemi@eggsagrobays.com', 'expired', eggs, 'client_admin', '2026-11-10T08:30:00+01:00'],
  ['emeka.obi@coldchain.ng', 'revoked', null, null, '2026-11-05T12:00:00+01:00'],
].map(([email, status, workspace, level, created], index) => ({
  id: 100 + index,
  kind: 'email' as const,
  email: email as string,
  code: `EMAILTOKEN${index}ABCDEFGHJKLMN`,
  batch: null,
  status: status as SignupInvite['status'],
  max_uses: 1,
  uses: status === 'used' ? 1 : 0,
  expires_at: status === 'expired' ? '2026-11-24T08:30:00+01:00' : '2026-12-15T10:12:00+01:00',
  workspace: workspace as SignupInvite['workspace'],
  access_level: level as SignupInvite['access_level'],
  invited_by: 'Obi Agrobays',
  sent_at: created as string,
  revoked_at: status === 'revoked' ? '2026-11-06T09:00:00+01:00' : null,
  created_at: created as string,
}));

signupInvites.push(
  ...['KTN4QW7RZP', 'M8XH2CJVLA', 'P3RD9GFUYE'].map((code, index) => ({
    id: 200 + index,
    kind: 'code' as const,
    email: null,
    code,
    batch: '0193b7a0-1111-7000-8000-00000000c0de',
    status: (index === 2 ? 'used' : 'active') as SignupInvite['status'],
    max_uses: index === 0 ? 25 : 10,
    uses: index === 0 ? 7 : index === 2 ? 10 : 2,
    expires_at: '2027-01-31T23:59:00+01:00',
    workspace: kano,
    access_level: 'producer' as const,
    invited_by: 'Obi Agrobays',
    sent_at: null,
    revoked_at: null,
    created_at: '2026-11-30T16:20:00+01:00',
  })),
);
