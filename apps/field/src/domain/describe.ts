import { currentTranslator } from '@/i18n/language';
import type { Translator } from '@/i18n/Translator';
import type { DomainEvent } from './events';

/** One-line human summary of an event, used in queues and history. */
export function describeEvent(event: DomainEvent, t: Translator = currentTranslator()): string {
  switch (event.type) {
    case 'origin.registered': {
      const p = event.payload as DomainEvent<'origin.registered'>['payload'];
      return t.t('events.origin', { name: p.name });
    }
    case 'production.recorded': {
      const p = event.payload as DomainEvent<'production.recorded'>['payload'];
      return t.plural('events.production', Object.keys(p.facts).length, { origin: p.origin_id });
    }
    case 'storage.recorded': {
      const p = event.payload as DomainEvent<'storage.recorded'>['payload'];
      return p.temperature_c !== null
        ? t.t('events.storageAt', {
            code: p.batch_code,
            location: p.location,
            temperature: p.temperature_c,
          })
        : t.t('events.storage', { code: p.batch_code, location: p.location });
    }
    case 'production.recorded': {
      const p = event.payload as DomainEvent<'production.recorded'>['payload'];
      const count = Object.keys(p.facts).length;
      return `Production at ${p.origin_id}, ${count} ${count === 1 ? 'fact' : 'facts'}`;
    }
    case 'storage.recorded': {
      const p = event.payload as DomainEvent<'storage.recorded'>['payload'];
      return `Store ${p.batch_code} in ${p.location}${p.temperature_c !== null ? ` at ${p.temperature_c} °C` : ''}`;
    }
    case 'harvest.collected': {
      const p = event.payload as DomainEvent<'harvest.collected'>['payload'];
      return t.t('events.harvest', { code: p.batch_code, count: p.quantity, unit: p.unit });
    }
    case 'lot.received': {
      const p = event.payload as DomainEvent<'lot.received'>['payload'];
      const total = p.inputs.reduce((sum, input) => sum + input.counted, 0);
      return t.t('events.received', { code: p.lot_code, count: total });
    }
    case 'lot.graded': {
      const p = event.payload as DomainEvent<'lot.graded'>['payload'];
      return t.t('events.graded', {
        code: p.lot_code,
        outputs: p.outputs.map((o) => `${o.quantity} ${o.grade}`).join(', '),
      });
    }
    case 'crates.packed': {
      const p = event.payload as DomainEvent<'crates.packed'>['payload'];
      return t.t('events.packed', { code: p.source_code, count: p.quantity });
    }
    case 'labels.printed': {
      const p = event.payload as DomainEvent<'labels.printed'>['payload'];
      return t.t('events.labels', { count: p.crate_codes.length });
    }
    case 'dispatch.sent': {
      const p = event.payload as DomainEvent<'dispatch.sent'>['payload'];
      return t.t('events.dispatch', { count: p.crate_codes.length });
    }
    case 'crate.assigned': {
      const p = event.payload as DomainEvent<'crate.assigned'>['payload'];
      return t.t('events.assigned', { code: p.crate_code, buyer: p.buyer_id });
    }
    case 'entry.corrected': {
      const p = event.payload as DomainEvent<'entry.corrected'>['payload'];
      const original = { ...event, type: p.original_type, payload: p.corrected } as DomainEvent;

      return t.t('events.corrected', { entry: describeEvent(original, t) });
    }
  }
}
