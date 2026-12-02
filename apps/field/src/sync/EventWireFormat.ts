import type {
  CorrectableType,
  CorrectionReason,
  EventPayloads,
  EventType,
  GeoPoint,
} from '@/domain/events';
import type { FactValue } from '@/domain/Dictionary';
import type { Commodity, PushEvent } from './types';

type Quantity = { quantity: number; unit: string };

type Fact = { key: string; value: string | number | boolean | null; unit?: string };

export type WireEvent = {
  id: string;
  type: EventType;
  stage: PushEvent['stage'];
  schema_version: number;
  occurred_at: string;
  actor_id: number | null;
  site_id: string | null;
  batch_refs: string[];
  supersedes: string | null;
  payload: Record<string, unknown>;
};

const reasonLabels: Record<CorrectionReason, string> = {
  counting_mistake: 'Counting mistake',
  damaged_after: 'Crates damaged after packing',
  other: 'Something else',
};

/** Translates locally stored events into the API's published event schemas (schemas/events/*.v1.json). */
export class EventWireFormat {
  constructor(private readonly commodity: () => Commodity) {}

  encode(event: PushEvent): WireEvent {
    const encoded = this.encodePayload(event.type, event.payload, event.occurred_at);

    return {
      id: event.id,
      type: event.type,
      stage: event.stage,
      schema_version: event.schema_version,
      occurred_at: event.occurred_at,
      actor_id: EventWireFormat.actorId(event.actor_id),
      site_id: event.site_id ? event.site_id.slice(0, 64) : null,
      batch_refs: encoded.refs,
      supersedes: event.supersedes,
      payload: encoded.payload,
    };
  }

  private encodePayload(
    type: EventType,
    payload: EventPayloads[EventType],
    occurredAt: string,
  ): { payload: Record<string, unknown>; refs: string[] } {
    switch (type) {
      case 'origin.registered': {
        const p = payload as EventPayloads['origin.registered'];
        const facts: Fact[] =
          p.area_ha !== null ? [{ key: 'origin.area_ha', value: p.area_ha, unit: 'ha' }] : [];

        for (const [key, value] of Object.entries(p.facts)) {
          facts.push({ key: EventWireFormat.factKey('origin', key), value });
        }

        return {
          payload: {
            origin_code: p.origin_id,
            name: p.name.slice(0, 160),
            kind: p.kind,
            geometry: EventWireFormat.geometry(p.kind, p.geometry),
            accuracy_m: p.accuracy_m,
            capture_method: 'gps',
            facts,
          },
          refs: [],
        };
      }

      case 'production.recorded': {
        const p = payload as EventPayloads['production.recorded'];

        return {
          payload: { origin_code: p.origin_id, facts: EventWireFormat.facts('origin', p.facts) },
          refs: [],
        };
      }

      case 'storage.recorded': {
        const p = payload as EventPayloads['storage.recorded'];

        return {
          payload: {
            batch_code: p.batch_code,
            location: p.location.slice(0, 120),
            temperature_c: p.temperature_c,
            facts: EventWireFormat.facts('storage', p.facts),
          },
          refs: [p.batch_code],
        };
      }

      case 'harvest.collected': {
        const p = payload as EventPayloads['harvest.collected'];
        const facts: Fact[] = [
          { key: 'harvest.pieces_per_unit', value: p.pieces_per_unit },
          { key: 'harvest.set_aside_pieces', value: p.set_aside_pieces },
        ];

        if (p.location) {
          facts.push(
            { key: 'location.latitude', value: p.location.latitude },
            { key: 'location.longitude', value: p.location.longitude },
          );

          if (p.location.accuracy !== null) {
            facts.push({ key: 'location.accuracy_m', value: p.location.accuracy, unit: 'm' });
          }
        }

        return {
          payload: {
            batch_code: p.batch_code,
            origin_code: p.origin_id,
            commodity: this.commodity().key,
            quantity: { quantity: p.quantity, unit: p.unit },
            collected_on: EventWireFormat.localDate(occurredAt),
            facts,
          },
          refs: [p.batch_code],
        };
      }

      case 'lot.received': {
        const p = payload as EventPayloads['lot.received'];
        const facts: Fact[] = [];

        if (p.handover.driver) {
          facts.push({ key: 'handover.driver', value: p.handover.driver });
        }

        if (p.handover.vehicle) {
          facts.push({ key: 'handover.vehicle', value: p.handover.vehicle });
        }

        facts.push({
          key: 'handover.declared_total',
          value: p.inputs.reduce((sum, input) => sum + input.declared, 0),
        });

        return {
          payload: {
            lot_code: p.lot_code,
            inputs: p.inputs.map((input) => ({
              batch_code: input.batch_code,
              quantity: this.quantity(input.counted),
            })),
            custody_model: p.custody,
            facts,
          },
          refs: [p.lot_code, ...p.inputs.map((input) => input.batch_code)],
        };
      }

      case 'lot.graded': {
        const p = payload as EventPayloads['lot.graded'];
        const graded = p.outputs.reduce((sum, output) => sum + output.quantity, 0);
        const lost = p.input_quantity - graded;

        return {
          payload: {
            input: { batch_code: p.lot_code, quantity: this.quantity(p.input_quantity) },
            outputs: p.outputs.map((output) => ({
              batch_code: output.batch_code,
              grade: output.grade.slice(0, 32),
              quantity: this.quantity(output.quantity),
            })),
            loss:
              lost > 0
                ? { quantity: this.quantity(lost), reason: 'Not accounted for at grading' }
                : null,
            facts: [
              ...p.hygiene.map((check) => ({
                key: EventWireFormat.factKey('hygiene', check.key),
                value: check.passed,
              })),
              ...Object.entries(p.facts ?? {}).map(([key, value]) => ({
                key: EventWireFormat.factKey('hygiene', key),
                value,
              })),
            ],
          },
          refs: [p.lot_code, ...p.outputs.map((output) => output.batch_code)],
        };
      }

      case 'crates.packed': {
        const p = payload as EventPayloads['crates.packed'];

        return {
          payload: {
            input: { batch_code: p.source_code, quantity: this.quantity(p.crate_codes.length) },
            crates: p.crate_codes.map((code) => ({ code, quantity: this.quantity(1) })),
          },
          refs: [p.source_code, ...p.crate_codes],
        };
      }

      case 'labels.printed': {
        const p = payload as EventPayloads['labels.printed'];

        return { payload: { codes: p.crate_codes, printer: null }, refs: p.crate_codes };
      }

      case 'dispatch.sent': {
        const p = payload as EventPayloads['dispatch.sent'];

        return {
          payload: {
            dispatch_code: p.dispatch_code,
            crate_codes: p.crate_codes,
            vehicle_ref: p.vehicle ? p.vehicle.slice(0, 64) : null,
            destination: { buyer_ref: p.buyer_id.slice(0, 64), address: null },
          },
          refs: [p.dispatch_code, ...p.crate_codes],
        };
      }

      case 'crate.assigned': {
        const p = payload as EventPayloads['crate.assigned'];

        return {
          payload: {
            crate_code: p.crate_code,
            buyer_ref: p.buyer_id.slice(0, 64),
            received_at: p.received_at,
          },
          refs: [p.crate_code],
        };
      }

      case 'entry.corrected': {
        const p = payload as EventPayloads['entry.corrected'];
        const corrected = this.encodePayload(
          p.original_type as CorrectableType,
          p.corrected,
          occurredAt,
        );
        const label = reasonLabels[p.reason];

        return {
          payload: {
            reason: (p.note ? `${label}: ${p.note}` : label).slice(0, 255),
            corrected_type: p.original_type,
            corrected_payload: corrected.payload,
          },
          refs: corrected.refs,
        };
      }
    }
  }

  private static facts(group: string, values: Record<string, FactValue>): Fact[] {
    return Object.entries(values).map(([key, value]) => ({
      key: EventWireFormat.factKey(group, key),
      value,
    }));
  }

  private quantity(value: number): Quantity {
    return { quantity: value, unit: this.commodity().unit };
  }

  /** Dictionary keys are lowercase dotted paths; bare local keys get the group as their prefix. */
  private static factKey(group: string, key: string): string {
    const normalized = key.toLowerCase().replace(/[^a-z0-9_.]/g, '_');

    return normalized.includes('.') ? normalized : `${group}.${normalized}`;
  }

  private static geometry(kind: string, points: GeoPoint[]) {
    const position = (point: GeoPoint) => [point.longitude, point.latitude];

    if (kind === 'polygon' && points.length >= 3) {
      return { type: 'Polygon', coordinates: [[...points.map(position), position(points[0])]] };
    }

    return { type: 'Point', coordinates: points[0] ? position(points[0]) : [0, 0] };
  }

  private static actorId(id: string): number | null {
    return /^\d+$/.test(id) ? Number(id) : null;
  }

  private static localDate(iso: string): string {
    const date = new Date(iso);
    const pad = (n: number) => String(n).padStart(2, '0');

    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
  }
}
