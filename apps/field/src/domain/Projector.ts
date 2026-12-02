import type { BatchRepository } from '@/data/BatchRepository';
import type { EventRepository } from '@/data/EventRepository';
import type { OriginRepository } from '@/data/OriginRepository';
import type { TaskRepository } from '@/data/TaskRepository';
import type { CorrectableType, DomainEvent, EventPayloads } from './events';

type Repos = {
  events: EventRepository;
  batches: BatchRepository;
  origins: OriginRepository;
  tasks: TaskRepository;
};

/** Applies captured events to the on-device projection so screens reflect work done offline. */
export class Projector {
  constructor(
    private readonly repos: Repos,
    private readonly commodity: () => string,
  ) {}

  async apply(event: DomainEvent): Promise<void> {
    if (event.type === 'entry.corrected') {
      const correction = event.payload as EventPayloads['entry.corrected'];

      const previous = event.supersedes
        ? await this.repos.events.effectivePayload(event.supersedes, event.id)
        : null;

      await this.revert(
        correction.original_type,
        previous as EventPayloads[CorrectableType] | null,
        event.occurred_at,
      );
      await this.project(correction.original_type, correction.corrected, event.occurred_at);

      return;
    }

    await this.project(
      event.type,
      event.payload as EventPayloads[CorrectableType],
      event.occurred_at,
    );
  }

  private async project(
    type: CorrectableType,
    payload: EventPayloads[CorrectableType],
    at: string,
  ): Promise<void> {
    const { batches, origins, tasks } = this.repos;

    switch (type) {
      case 'origin.registered': {
        const p = payload as EventPayloads['origin.registered'];

        await origins.upsert({
          id: p.origin_id,
          code: p.origin_id,
          name: p.name,
          actor_name: null,
          kind: p.kind,
          geometry: p.geometry,
          accuracy_m: p.accuracy_m,
          area_ha: p.area_ha,
          facts: p.facts,
        });
        break;
      }

      case 'production.recorded': {
        const p = payload as EventPayloads['production.recorded'];
        const origin = await origins.find(p.origin_id);

        if (origin) {
          await origins.upsert({ ...origin, facts: { ...origin.facts, ...p.facts } });
        }
        break;
      }

      case 'storage.recorded': {
        const p = payload as EventPayloads['storage.recorded'];
        const batch = await batches.find(p.batch_code);

        if (batch) {
          await batches.upsert({
            ...batch,
            meta: {
              ...batch.meta,
              stored_at: at,
              storage_location: p.location,
              storage_temperature_c: p.temperature_c,
            },
            updated_at: at,
          });
        }
        break;
      }

      case 'harvest.collected': {
        const p = payload as EventPayloads['harvest.collected'];

        await batches.upsert({
          code: p.batch_code,
          kind: 'harvest',
          commodity: this.commodity(),
          quantity: p.quantity,
          unit: p.unit,
          stage: 'harvest',
          status: 'open',
          origin_id: p.origin_id,
          custody: 'identity_preserved',
          grade: null,
          parents: [],
          meta: { set_aside_pieces: p.set_aside_pieces, collected_at: at },
          created_at: at,
          updated_at: at,
        });
        break;
      }

      case 'lot.received': {
        const p = payload as EventPayloads['lot.received'];
        const existing = await batches.find(p.lot_code);
        const received = p.inputs.reduce((sum, input) => sum + input.counted, 0);
        const inputCodes = p.inputs.map((input) => input.batch_code);
        const first = await batches.find(inputCodes[0]);

        await batches.setStatus(inputCodes, 'consumed', at);
        await batches.upsert({
          code: p.lot_code,
          kind: 'lot',
          commodity: this.commodity(),
          quantity: (existing?.quantity ?? 0) + received,
          unit: first?.unit ?? 'crate',
          stage: 'aggregation',
          status: 'open',
          origin_id: existing?.origin_id ?? first?.origin_id ?? null,
          custody: p.custody,
          grade: null,
          parents: Array.from(new Set([...(existing?.parents ?? []), ...inputCodes])),
          meta: { ...(existing?.meta ?? {}), received_at: at },
          created_at: existing?.created_at ?? at,
          updated_at: at,
        });

        for (const code of inputCodes) {
          await tasks.completeFor('receive', code);
        }
        break;
      }

      case 'lot.graded': {
        const p = payload as EventPayloads['lot.graded'];
        const lot = await batches.find(p.lot_code);

        await batches.setStatus([p.lot_code], 'consumed', at);

        for (const output of p.outputs) {
          await batches.upsert({
            code: output.batch_code,
            kind: 'graded',
            commodity: this.commodity(),
            quantity: output.quantity,
            unit: lot?.unit ?? 'crate',
            stage: 'processing',
            status: output.quantity > 0 ? 'open' : 'consumed',
            origin_id: lot?.origin_id ?? null,
            custody: lot?.custody ?? null,
            grade: output.grade,
            parents: [p.lot_code],
            meta: {
              hygiene_passed: p.hygiene.every((check) => check.passed),
              initial_quantity: output.quantity,
            },
            created_at: at,
            updated_at: at,
          });
        }

        await tasks.completeFor('grade', p.lot_code);
        break;
      }

      case 'crates.packed': {
        const p = payload as EventPayloads['crates.packed'];
        const source = await batches.find(p.source_code);

        for (const code of p.crate_codes) {
          await batches.upsert({
            code,
            kind: 'crate',
            commodity: this.commodity(),
            quantity: 1,
            unit: 'crate',
            stage: 'distribution',
            status: 'open',
            origin_id: source?.origin_id ?? null,
            custody: source?.custody ?? null,
            grade: source?.grade ?? null,
            parents: [p.source_code],
            meta: { packed_at: at },
            created_at: at,
            updated_at: at,
          });
        }

        if (source) {
          const left = source.quantity - p.quantity;

          await batches.upsert({
            ...source,
            quantity: left,
            status: left > 0 ? 'open' : 'consumed',
            updated_at: at,
          });
        }

        await tasks.completeFor('pack', p.source_code);
        break;
      }

      case 'labels.printed': {
        const p = payload as EventPayloads['labels.printed'];

        for (const code of p.crate_codes) {
          const crate = await batches.find(code);

          if (crate) {
            await batches.upsert({
              ...crate,
              meta: { ...crate.meta, labelled_at: at },
              updated_at: at,
            });
          }
        }
        break;
      }

      case 'dispatch.sent': {
        const p = payload as EventPayloads['dispatch.sent'];

        await batches.setStatus(p.crate_codes, 'dispatched', at);
        await tasks.completeFor('dispatch', p.dispatch_code);
        break;
      }

      case 'crate.assigned': {
        const p = payload as EventPayloads['crate.assigned'];
        const crate = await batches.find(p.crate_code);

        if (crate) {
          await batches.upsert({
            ...crate,
            stage: 'buyer',
            status: 'dispatched',
            meta: { ...crate.meta, holder: p.buyer_id, delivered_at: p.received_at ?? at },
            updated_at: at,
          });
        }
        break;
      }
    }
  }

  private async revert(
    type: CorrectableType,
    payload: EventPayloads[CorrectableType] | null,
    at: string,
  ): Promise<void> {
    if (!payload) {
      return;
    }

    const { batches } = this.repos;

    switch (type) {
      case 'crates.packed': {
        const p = payload as EventPayloads['crates.packed'];
        const source = await batches.find(p.source_code);

        if (source) {
          await batches.upsert({
            ...source,
            quantity: source.quantity + p.quantity,
            status: source.quantity + p.quantity > 0 ? 'open' : 'consumed',
            updated_at: at,
          });
        }

        await batches.setStatus(p.crate_codes, 'consumed', at);
        break;
      }

      case 'lot.received': {
        const p = payload as EventPayloads['lot.received'];
        const lot = await batches.find(p.lot_code);
        const received = p.inputs.reduce((sum, input) => sum + input.counted, 0);

        await batches.setStatus(
          p.inputs.map((input) => input.batch_code),
          'open',
          at,
        );

        if (lot) {
          await batches.upsert({
            ...lot,
            quantity: Math.max(0, lot.quantity - received),
            updated_at: at,
          });
        }
        break;
      }

      case 'lot.graded': {
        const p = payload as EventPayloads['lot.graded'];

        await batches.setStatus([p.lot_code], 'open', at);
        await batches.setStatus(
          p.outputs.map((output) => output.batch_code),
          'consumed',
          at,
        );
        break;
      }

      case 'crate.assigned': {
        const p = payload as EventPayloads['crate.assigned'];
        const crate = await batches.find(p.crate_code);

        if (crate) {
          const { holder: _holder, delivered_at: _deliveredAt, ...meta } = crate.meta;

          await batches.upsert({ ...crate, stage: 'distribution', meta, updated_at: at });
        }
        break;
      }

      default:
        break;
    }
  }
}
