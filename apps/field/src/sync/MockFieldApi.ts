import type { Batch } from '@/data/BatchRepository';
import type { DictionaryKey } from '@/domain/Dictionary';
import type { EventPayloads } from '@/domain/events';
import {
  ApiError,
  type Actor,
  type Bootstrap,
  type FieldApi,
  type OtpRequestResult,
  type OtpVerifyResult,
  type PushEvent,
  type PushResult,
} from './types';

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** In-app stand-in for the API, used until the real endpoints exist and for demos. */
export class MockFieldApi implements FieldApi {
  private readonly quantities = new Map<string, number>();
  private readonly seen = new Set<string>();
  private readonly seed = MockFieldApi.buildSeed();

  constructor(private readonly latencyMs = 450) {
    for (const batch of this.seed.batches) {
      this.quantities.set(batch.code, batch.quantity);
    }
  }

  async requestOtp(phone: string): Promise<OtpRequestResult> {
    await wait(this.latencyMs);

    if (phone.replace(/\D/g, '').length < 10) {
      throw new ApiError('Enter a full phone number', 422, {
        phone: ['Enter a full phone number'],
      });
    }

    return { resend_in: 45 };
  }

  async verifyOtp(_phone: string, code: string): Promise<OtpVerifyResult> {
    await wait(this.latencyMs);

    if (code === '000000') {
      throw new ApiError('That code is not right. Check the text and try again.', 422, {
        code: ['Invalid code'],
      });
    }

    return { token: `mock-${Date.now()}`, actor: this.seed.actor };
  }

  async bootstrap(_token: string, _deviceId: string, since: string | null): Promise<Bootstrap> {
    await wait(this.latencyMs);

    if (since) {
      return { ...this.seed, origins: [], batches: [], tasks: [], code_ranges: [], cursor: since };
    }

    return this.seed;
  }

  async pushEvents(
    _token: string,
    _deviceId: string,
    events: PushEvent[],
    _queued: number,
  ): Promise<PushResult[]> {
    await wait(this.latencyMs * 2);

    return events.map((event) => this.accept(event));
  }

  async uploadAttachment(): Promise<void> {
    await wait(this.latencyMs * 3);
  }

  private accept(event: PushEvent): PushResult {
    if (this.seen.has(event.id)) {
      return { id: event.id, status: 'duplicate', flags: [] };
    }

    this.seen.add(event.id);

    if (
      event.type === 'crates.packed' ||
      (event.type === 'entry.corrected' &&
        (event.payload as EventPayloads['entry.corrected']).original_type === 'crates.packed')
    ) {
      const payload = (
        event.type === 'crates.packed'
          ? event.payload
          : (event.payload as EventPayloads['entry.corrected']).corrected
      ) as EventPayloads['crates.packed'];
      const available = this.quantities.get(payload.source_code) ?? payload.quantity;

      if (payload.quantity > available) {
        return {
          id: event.id,
          status: 'flagged',
          flags: [
            {
              code: 'quantity_exceeds_input',
              message: `Saved, but flagged: the lot only had ${available}`,
            },
          ],
        };
      }

      this.quantities.set(payload.source_code, available - payload.quantity);
    }

    if (event.type === 'lot.graded') {
      const payload = event.payload as EventPayloads['lot.graded'];

      for (const output of payload.outputs) {
        this.quantities.set(output.batch_code, output.quantity);
      }
    }

    return { id: event.id, status: 'accepted', flags: [] };
  }

  /** The egg pilot's dictionary with the EU Deforestation profile's origin keys enabled. */
  private static dictionary(): DictionaryKey[] {
    const key = (
      entry: Pick<DictionaryKey, 'key' | 'label' | 'group' | 'value_type'> & Partial<DictionaryKey>,
    ): DictionaryKey => ({ unit: null, options: [], subjects: ['batch'], help: null, ...entry });

    return [
      key({
        key: 'flock.size',
        label: 'Flock size',
        group: 'production',
        value_type: 'integer',
        unit: 'birds',
        subjects: ['origin'],
      }),
      key({
        key: 'flock.age_weeks',
        label: 'Flock age',
        group: 'production',
        value_type: 'integer',
        unit: 'weeks',
        subjects: ['origin'],
      }),
      key({
        key: 'feed.type',
        label: 'Feed type',
        group: 'production',
        value_type: 'enum',
        options: ['layer mash', 'pellets', 'mixed'],
        subjects: ['origin'],
      }),
      key({
        key: 'production.date',
        label: 'Production date',
        group: 'production',
        value_type: 'date',
      }),
      key({
        key: 'hygiene.shell_clean',
        label: 'Shells clean',
        group: 'hygiene',
        value_type: 'boolean',
      }),
      key({
        key: 'hygiene.cracks_checked',
        label: 'Checked for cracks',
        group: 'hygiene',
        value_type: 'boolean',
      }),
      key({ key: 'hygiene.candled', label: 'Candled', group: 'hygiene', value_type: 'boolean' }),
      key({
        key: 'hygiene.temperature_c',
        label: 'Storage temperature',
        group: 'hygiene',
        value_type: 'number',
        unit: '°C',
      }),
      key({
        key: 'hygiene.inspector_note',
        label: 'Inspector note',
        group: 'hygiene',
        value_type: 'string',
      }),
      key({
        key: 'harvest.set_aside_pieces',
        label: 'Pieces set aside',
        group: 'harvest',
        value_type: 'integer',
        unit: 'egg',
      }),
      key({
        key: 'eudr.country_of_production',
        label: 'Country of production',
        group: 'eu_deforestation',
        value_type: 'string',
        subjects: ['origin'],
        help: 'Two-letter ISO 3166-1 code, e.g. NG.',
      }),
      key({
        key: 'eudr.plot_area_ha',
        label: 'Plot area',
        group: 'eu_deforestation',
        value_type: 'number',
        unit: 'ha',
        subjects: ['origin'],
        help: 'Needed when the plot is captured as a point. Above 4 ha, walk the boundary instead.',
      }),
      key({
        key: 'eudr.deforestation_free',
        label: 'Not deforested after 31 Dec 2020',
        group: 'eu_deforestation',
        value_type: 'boolean',
        subjects: ['origin'],
        help: 'Attach the land-use analysis or satellite check as evidence.',
      }),
      key({
        key: 'eudr.legal_land_use',
        label: 'Right to use the land',
        group: 'eu_deforestation',
        value_type: 'boolean',
        subjects: ['origin'],
        help: 'Attach the title, lease, customary-rights or permit document as evidence.',
      }),
    ];
  }

  private static buildSeed(): Bootstrap {
    const now = new Date();
    const at = (daysAgo: number, hour: number, minute = 0) => {
      const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - daysAgo, hour, minute);

      return d.toISOString();
    };
    const actor: Actor = {
      id: 'act_musa',
      name: 'A. Musa',
      short_name: 'Musa',
      roles: ['inspector', 'collection_point'],
      tenant: { id: 'ten_agrobays', name: 'Agrobays' },
      site: { id: 'site_barnawa', name: 'Barnawa collection point', locality: 'Kaduna' },
    };
    const batch = (
      b: Partial<Batch> & Pick<Batch, 'code' | 'kind' | 'quantity' | 'stage'>,
    ): Batch => ({
      commodity: 'eggs',
      unit: 'crate',
      status: 'open',
      origin_id: null,
      custody: 'identity_preserved',
      grade: null,
      parents: [],
      meta: {},
      created_at: at(1, 7, 30),
      updated_at: at(1, 7, 30),
      ...b,
    });

    return {
      actor,
      commodity: {
        key: 'eggs',
        name: 'Eggs',
        unit: 'crate',
        pieces_per_unit: 30,
        piece_name: 'egg',
        grades: ['A', 'Reject'],
      },
      dictionary: MockFieldApi.dictionary(),
      origins: [
        {
          id: 'ORG-0021',
          code: 'ORG-0021',
          name: 'Danjuma Layers Farm',
          actor_name: 'Danjuma Ibrahim',
          kind: 'polygon',
          geometry: [],
          accuracy_m: 4,
          area_ha: 1.8,
          facts: { 'flock.size': 2400, 'feed.type': 'layer mash' },
        },
        {
          id: 'ORG-0034',
          code: 'ORG-0034',
          name: 'Hauwa Poultry',
          actor_name: 'Hauwa Bello',
          kind: 'point',
          geometry: [{ latitude: 10.4801, longitude: 7.4302, accuracy: 6 }],
          accuracy_m: 6,
          area_ha: null,
          facts: { 'flock.size': 1200 },
        },
        {
          id: 'ORG-0040',
          code: 'ORG-0040',
          name: 'Kawo Layers',
          actor_name: 'Sani Kawo',
          kind: 'facility',
          geometry: [],
          accuracy_m: null,
          area_ha: null,
          facts: { birds: 3100 },
        },
      ],
      batches: [
        batch({
          code: 'H-0412',
          kind: 'harvest',
          quantity: 42,
          stage: 'harvest',
          status: 'consumed',
          origin_id: 'ORG-0021',
        }),
        batch({
          code: 'H-0413',
          kind: 'harvest',
          quantity: 36,
          stage: 'harvest',
          origin_id: 'ORG-0034',
          meta: {
            declared: 36,
            driver: 'Ibrahim S.',
            vehicle: 'KAD 241 XY',
            left_farm_at: at(0, 8, 10),
          },
        }),
        batch({
          code: 'AG-0188',
          kind: 'lot',
          quantity: 42,
          stage: 'aggregation',
          origin_id: 'ORG-0021',
          parents: ['H-0412'],
        }),
        batch({
          code: 'AG-0187',
          kind: 'lot',
          quantity: 41,
          stage: 'aggregation',
          status: 'consumed',
          origin_id: 'ORG-0040',
        }),
        batch({
          code: 'G-0411-A',
          kind: 'graded',
          quantity: 40,
          stage: 'processing',
          origin_id: 'ORG-0040',
          grade: 'A',
          parents: ['AG-0187'],
        }),
        ...['AB-2274', 'AB-2275', 'AB-2276', 'AB-2277', 'AB-2278', 'AB-2279'].map((code) =>
          batch({
            code,
            kind: 'crate',
            quantity: 1,
            stage: 'distribution',
            origin_id: 'ORG-0040',
            grade: 'A',
            parents: ['G-0410-A'],
          }),
        ),
      ],
      tasks: [
        {
          id: 'tsk_1',
          kind: 'grade',
          title: 'Check and grade AG-0188',
          subtitle: 'H-0412 · 42 crates from Danjuma',
          batch_code: 'AG-0188',
          due_label: null,
          position: 1,
          done: 0,
        },
        {
          id: 'tsk_2',
          kind: 'pack',
          title: 'Pack G-0411-A',
          subtitle: '40 crates · Grade A',
          batch_code: 'G-0411-A',
          due_label: null,
          position: 2,
          done: 0,
        },
        {
          id: 'tsk_3',
          kind: 'receive',
          title: 'Receive H-0413',
          subtitle: '36 crates from Hauwa Poultry',
          batch_code: 'H-0413',
          due_label: null,
          position: 3,
          done: 0,
        },
        {
          id: 'tsk_4',
          kind: 'dispatch',
          title: 'Dispatch to Kaduna hub',
          subtitle: 'Eggs@Agrobays · pickup 14:00',
          batch_code: 'DS-0001',
          due_label: '14:00',
          position: 4,
          done: 0,
        },
      ],
      buyers: [
        { id: 'act_hub_kaduna', name: 'Eggs@Agrobays Kaduna hub', kind: 'Buyer', verified: true },
        { id: 'act_ngozi_store', name: 'Mama Ngozi Store', kind: 'Retailer', verified: true },
        { id: 'act_sabo_market', name: 'Sabo Market Traders', kind: 'Buyer', verified: false },
      ],
      vehicles: [{ id: 'veh_1', plate: 'KAD 241 XY', driver: 'Ibrahim S.' }],
      code_ranges: [
        { prefix: 'ORG', first: 41, last: 60, width: 4 },
        { prefix: 'H', first: 414, last: 499, width: 4 },
        { prefix: 'AG', first: 189, last: 260, width: 4 },
        { prefix: 'G', first: 412, last: 500, width: 4 },
        { prefix: 'AB', first: 2280, last: 2399, width: 4 },
        { prefix: 'DS', first: 1, last: 50, width: 4 },
      ],
      cursor: now.toISOString(),
    };
  }
}
