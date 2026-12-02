import type { Batch, BatchRepository } from '@/data/BatchRepository';
import type { EventRepository } from '@/data/EventRepository';
import type { Origin, OriginRepository } from '@/data/OriginRepository';
import type { TaskRepository } from '@/data/TaskRepository';
import type { DomainEvent, EventPayloads, EventType } from './events';
import { Projector } from './Projector';

class FakeBatches {
  readonly rows = new Map<string, Batch>();

  async upsert(batch: Batch) {
    this.rows.set(batch.code, { ...batch });
  }

  async find(code: string) {
    return this.rows.get(code) ?? null;
  }

  async setStatus(codes: string[], status: Batch['status']) {
    for (const code of codes) {
      const row = this.rows.get(code);

      if (row) {
        row.status = status;
      }
    }
  }
}

function event<T extends EventType>(
  id: string,
  type: T,
  payload: EventPayloads[T],
  supersedes: string | null = null,
): DomainEvent<T> {
  const at = '2026-12-01T08:00:00.000Z';

  return {
    id,
    type,
    stage: 'distribution',
    occurred_at: at,
    recorded_at: at,
    actor_id: 'a',
    site_id: null,
    payload,
    supersedes,
    schema_version: 1,
    sync_state: 'queued',
    flags: [],
    attempts: 0,
    synced_at: null,
    resolution: null,
  };
}

function setup() {
  const batches = new FakeBatches();
  const recorded = new Map<string, DomainEvent>();
  const events = {
    effectivePayload: async (id: string) => recorded.get(id)?.payload ?? null,
  } as unknown as EventRepository;
  const tasks = { completeFor: async () => undefined } as unknown as TaskRepository;
  const originRows = new Map<string, Origin>();
  const origins = {
    upsert: async (origin: Origin) => void originRows.set(origin.id, { ...origin }),
    find: async (id: string) => originRows.get(id) ?? null,
  } as unknown as OriginRepository;
  const projector = new Projector(
    { events, batches: batches as unknown as BatchRepository, origins, tasks },
    () => 'eggs',
  );

  return { batches, origins: originRows, recorded, projector };
}

const graded: Batch = {
  code: 'G-0414-A',
  kind: 'graded',
  commodity: 'eggs',
  quantity: 28,
  unit: 'crate',
  stage: 'processing',
  status: 'open',
  origin_id: 'ORG-1',
  custody: 'identity_preserved',
  grade: 'A',
  parents: ['AG-1'],
  meta: {},
  created_at: '2026-12-01T07:00:00.000Z',
  updated_at: '2026-12-01T07:00:00.000Z',
};

describe('Projector', () => {
  it('splits a graded batch into crates and keeps the overdraw visible', async () => {
    const { batches, projector } = setup();

    await batches.upsert(graded);
    await projector.apply(
      event('e1', 'crates.packed', {
        source_code: 'G-0414-A',
        crate_codes: Array.from({ length: 29 }, (_, i) => `AB-${i}`),
        quantity: 29,
      }),
    );

    expect(batches.rows.get('G-0414-A')).toMatchObject({ quantity: -1, status: 'consumed' });
    expect(batches.rows.get('AB-0')).toMatchObject({
      kind: 'crate',
      parents: ['G-0414-A'],
      origin_id: 'ORG-1',
    });
  });

  it('a correction reverts the original effect before applying the corrected one', async () => {
    const { batches, recorded, projector } = setup();
    const codes = Array.from({ length: 29 }, (_, i) => `AB-${i}`);
    const original = event('e1', 'crates.packed', {
      source_code: 'G-0414-A',
      crate_codes: codes,
      quantity: 29,
    });

    await batches.upsert(graded);
    recorded.set('e1', original);
    await projector.apply(original);
    await projector.apply(
      event(
        'e2',
        'entry.corrected',
        {
          reason: 'counting_mistake',
          note: null,
          original_type: 'crates.packed',
          corrected: { source_code: 'G-0414-A', crate_codes: codes.slice(0, 28), quantity: 28 },
        },
        'e1',
      ),
    );

    expect(batches.rows.get('G-0414-A')).toMatchObject({ quantity: 0, status: 'consumed' });
    expect(batches.rows.get('AB-27')?.status).toBe('open');
    expect(batches.rows.get('AB-28')?.status).toBe('consumed');
  });

  it('records the buyer on a crate and clears it when the handover is corrected away', async () => {
    const { batches, recorded, projector } = setup();
    const crate: Batch = {
      ...graded,
      code: 'AB-1',
      kind: 'crate',
      quantity: 1,
      stage: 'distribution',
      status: 'dispatched',
      parents: ['G-0414-A'],
    };
    const handover = event('e1', 'crate.assigned', {
      crate_code: 'AB-1',
      buyer_id: 'ACT-0102',
      received_at: '2026-12-01T09:00:00.000Z',
    });

    await batches.upsert(crate);
    recorded.set('e1', handover);
    await projector.apply(handover);

    expect(batches.rows.get('AB-1')).toMatchObject({
      stage: 'buyer',
      meta: { holder: 'ACT-0102', delivered_at: '2026-12-01T09:00:00.000Z' },
    });

    await projector.apply(
      event(
        'e2',
        'entry.corrected',
        {
          reason: 'other',
          note: null,
          original_type: 'crate.assigned',
          corrected: { crate_code: 'AB-1', buyer_id: 'ACT-0200', received_at: null },
        },
        'e1',
      ),
    );

    expect(batches.rows.get('AB-1')?.meta).toMatchObject({ holder: 'ACT-0200' });
  });

  it('merges production facts into the origin and notes where a batch is stored', async () => {
    const { batches, origins, projector } = setup();

    origins.set('ORG-1', {
      id: 'ORG-1',
      code: 'ORG-1',
      name: 'Danjuma Layers Farm',
      actor_name: null,
      kind: 'point',
      geometry: [],
      accuracy_m: null,
      area_ha: null,
      facts: { 'flock.size': 2000, 'feed.type': 'pellets' },
    });
    await batches.upsert(graded);

    await projector.apply(
      event('e1', 'production.recorded', { origin_id: 'ORG-1', facts: { 'flock.size': 2400 } }),
    );
    await projector.apply(
      event('e2', 'storage.recorded', {
        batch_code: 'G-0414-A',
        location: 'Cold room 1',
        temperature_c: 12,
        facts: {},
      }),
    );

    expect(origins.get('ORG-1')?.facts).toEqual({ 'flock.size': 2400, 'feed.type': 'pellets' });
    expect(batches.rows.get('G-0414-A')?.meta).toMatchObject({
      storage_location: 'Cold room 1',
      storage_temperature_c: 12,
    });
  });
});
