import type { DomainEvent, EventPayloads, EventType } from '@/domain/events';
import { eventStages } from '@/domain/events';
import { EventWireFormat } from './EventWireFormat';

const commodity = {
  key: 'eggs',
  name: 'Eggs',
  unit: 'crate',
  pieces_per_unit: 30,
  piece_name: 'egg',
  grades: ['A', 'Reject'],
};

const wire = new EventWireFormat(() => commodity);

function event<T extends EventType>(
  type: T,
  payload: EventPayloads[T],
  supersedes: string | null = null,
) {
  return {
    id: '01936b8e-0000-7000-8000-000000000001',
    type,
    stage: eventStages[type],
    occurred_at: '2026-12-01T06:30:00.000Z',
    recorded_at: '2026-12-01T06:30:01.000Z',
    actor_id: '12',
    site_id: 'SITE-BARNAWA',
    payload,
    supersedes,
    schema_version: 1,
  } as Pick<
    DomainEvent<T>,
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
}

const samples = {
  origin: event('origin.registered', {
    origin_id: 'ORG-0041',
    name: 'Yakubu Layers Farm',
    kind: 'polygon',
    geometry: [
      { latitude: 10.5, longitude: 7.4, accuracy: 4 },
      { latitude: 10.501, longitude: 7.4, accuracy: 4 },
      { latitude: 10.501, longitude: 7.401, accuracy: 4 },
    ],
    accuracy_m: 4,
    area_ha: 3.1,
    capture_method: 'gps_walk',
    facts: {},
  }),
  harvest: event('harvest.collected', {
    batch_code: 'H-0414',
    origin_id: 'ORG-0021',
    quantity: 32,
    unit: 'crate',
    pieces_per_unit: 30,
    set_aside_pieces: 2,
    location: { latitude: 10.474, longitude: 7.418, accuracy: 5 },
    photo_uri: null,
  }),
  received: event('lot.received', {
    lot_code: 'AG-0189',
    new_lot: true,
    custody: 'identity_preserved',
    inputs: [{ batch_code: 'H-0413', declared: 36, counted: 35 }],
    handover: { driver: 'Ibrahim S.', vehicle: 'KAD 241 XY', signature: null },
  }),
  graded: event('lot.graded', {
    lot_code: 'AG-0188',
    input_quantity: 42,
    outputs: [
      { batch_code: 'G-0412-A', grade: 'A', quantity: 40 },
      { batch_code: 'G-0412-R', grade: 'Reject', quantity: 1 },
    ],
    hygiene: [
      { key: 'shells_clean', label: 'Shells clean', passed: true },
      { key: 'hygiene.cold_chain', label: 'Cold chain', passed: false },
    ],
  }),
  packed: event('crates.packed', {
    source_code: 'G-0411-A',
    crate_codes: ['AB-2280', 'AB-2281'],
    quantity: 2,
  }),
  labels: event('labels.printed', { crate_codes: ['AB-2280', 'AB-2281'] }),
  dispatch: event('dispatch.sent', {
    dispatch_code: 'DS-0001',
    crate_codes: ['AB-2280'],
    buyer_id: 'BUY-0007',
    vehicle: 'KAD 241 XY',
    driver: 'Ibrahim S.',
  }),
  corrected: event(
    'entry.corrected',
    {
      reason: 'other',
      note: 'Two crates went back to the farm',
      original_type: 'crates.packed',
      corrected: { source_code: 'G-0411-A', crate_codes: ['AB-2280'], quantity: 1 },
    },
    '01936b8e-0000-7000-8000-000000000000',
  ),
};

describe('EventWireFormat', () => {
  it('builds the envelope the API expects', () => {
    const encoded = wire.encode(samples.packed);

    expect(encoded).toEqual(
      expect.objectContaining({
        actor_id: 12,
        site_id: 'SITE-BARNAWA',
        batch_refs: ['G-0411-A', 'AB-2280', 'AB-2281'],
      }),
    );
    expect(encoded).not.toHaveProperty('recorded_at');
  });

  it('closes walked boundaries as GeoJSON polygons in longitude, latitude order', () => {
    const geometry = wire.encode(samples.origin).payload.geometry as {
      type: string;
      coordinates: number[][][];
    };

    expect(geometry.type).toBe('Polygon');
    expect(geometry.coordinates[0]).toHaveLength(4);
    expect(geometry.coordinates[0][0]).toEqual([7.4, 10.5]);
    expect(geometry.coordinates[0][3]).toEqual(geometry.coordinates[0][0]);
  });

  it('sends counted crates as quantities and records the shortfall as loss', () => {
    expect(wire.encode(samples.received).payload.inputs).toEqual([
      { batch_code: 'H-0413', quantity: { quantity: 35, unit: 'crate' } },
    ]);
    expect(wire.encode(samples.graded).payload.loss).toEqual({
      quantity: { quantity: 1, unit: 'crate' },
      reason: 'Not accounted for at grading',
    });
  });

  it('turns hygiene checks into dictionary facts', () => {
    expect(wire.encode(samples.graded).payload.facts).toEqual([
      { key: 'hygiene.shells_clean', value: true },
      { key: 'hygiene.cold_chain', value: false },
    ]);
  });

  it('sends inspection readings with their own value types next to the checks', () => {
    const graded = wire.encode(
      event('lot.graded', {
        lot_code: 'AG-0188',
        input_quantity: 2,
        outputs: [{ batch_code: 'G-0412-A', grade: 'A', quantity: 2 }],
        hygiene: [{ key: 'hygiene.candled', label: 'Candled', passed: true }],
        facts: { 'hygiene.temperature_c': 18.5, 'hygiene.inspector_note': 'Clean' },
      }),
    );

    expect(graded.payload.facts).toEqual([
      { key: 'hygiene.candled', value: true },
      { key: 'hygiene.temperature_c', value: 18.5 },
      { key: 'hygiene.inspector_note', value: 'Clean' },
    ]);
  });

  it('encodes the corrected payload in the same wire shape', () => {
    expect(wire.encode(samples.corrected).payload).toEqual({
      reason: 'Something else: Two crates went back to the farm',
      corrected_type: 'crates.packed',
      corrected_payload: {
        input: { batch_code: 'G-0411-A', quantity: { quantity: 1, unit: 'crate' } },
        crates: [{ code: 'AB-2280', quantity: { quantity: 1, unit: 'crate' } }],
      },
    });
  });

  it('sends a buyer handover as crate.assigned with the buyer reference', () => {
    const encoded = wire.encode(
      event('crate.assigned', {
        crate_code: 'AB-2280',
        buyer_id: 'ACT-0102',
        received_at: '2026-12-01T09:00:00.000Z',
      }),
    );

    expect(encoded.stage).toBe('buyer');
    expect(encoded.batch_refs).toEqual(['AB-2280']);
    expect(encoded.payload).toEqual({
      crate_code: 'AB-2280',
      buyer_ref: 'ACT-0102',
      received_at: '2026-12-01T09:00:00.000Z',
    });
  });

  it('sends production facts against the origin code', () => {
    const encoded = wire.encode(
      event('production.recorded', {
        origin_id: 'ORG-0021',
        facts: { 'flock.size': 2400, 'feed.type': 'pellets' },
      }),
    );

    expect(encoded.stage).toBe('production');
    expect(encoded.payload).toEqual({
      origin_code: 'ORG-0021',
      facts: [
        { key: 'flock.size', value: 2400 },
        { key: 'feed.type', value: 'pellets' },
      ],
    });
  });

  it('sends cold-room storage with its location and temperature', () => {
    const encoded = wire.encode(
      event('storage.recorded', {
        batch_code: 'G-0411-A',
        location: 'Cold room 1',
        temperature_c: 12.5,
        facts: {},
      }),
    );

    expect(encoded.stage).toBe('storage');
    expect(encoded.batch_refs).toEqual(['G-0411-A']);
    expect(encoded.payload).toEqual({
      batch_code: 'G-0411-A',
      location: 'Cold room 1',
      temperature_c: 12.5,
      facts: [],
    });
  });

  it('leaves non-numeric actor ids for the server to fill from the token', () => {
    expect(wire.encode({ ...samples.labels, actor_id: 'unknown' }).actor_id).toBeNull();
  });
});
