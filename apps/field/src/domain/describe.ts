import type { DomainEvent } from './events';

/** One-line human summary of an event, used in queues and history. */
export function describeEvent(event: DomainEvent): string {
  switch (event.type) {
    case 'origin.registered': {
      const p = event.payload as DomainEvent<'origin.registered'>['payload'];
      return `Register ${p.name}`;
    }
    case 'harvest.collected': {
      const p = event.payload as DomainEvent<'harvest.collected'>['payload'];
      return `Collect ${p.batch_code}, ${p.quantity} ${p.unit}s`;
    }
    case 'lot.received': {
      const p = event.payload as DomainEvent<'lot.received'>['payload'];
      const total = p.inputs.reduce((sum, input) => sum + input.counted, 0);
      return `Receive into ${p.lot_code}, ${total} crates`;
    }
    case 'lot.graded': {
      const p = event.payload as DomainEvent<'lot.graded'>['payload'];
      return `Grade ${p.lot_code} · ${p.outputs.map((o) => `${o.quantity} ${o.grade}`).join(', ')}`;
    }
    case 'crates.packed': {
      const p = event.payload as DomainEvent<'crates.packed'>['payload'];
      return `Pack ${p.source_code}, ${p.quantity} crates`;
    }
    case 'labels.printed': {
      const p = event.payload as DomainEvent<'labels.printed'>['payload'];
      return `Print labels, ${p.crate_codes.length} crates`;
    }
    case 'dispatch.sent': {
      const p = event.payload as DomainEvent<'dispatch.sent'>['payload'];
      return `Dispatch ${p.crate_codes.length} crates`;
    }
    case 'crate.assigned': {
      const p = event.payload as DomainEvent<'crate.assigned'>['payload'];
      return `Hand ${p.crate_code} to buyer ${p.buyer_id}`;
    }
    case 'entry.corrected': {
      const p = event.payload as DomainEvent<'entry.corrected'>['payload'];

      return `Corrected: ${describeEvent({ ...event, type: p.original_type, payload: p.corrected } as DomainEvent)}`;
    }
  }
}
