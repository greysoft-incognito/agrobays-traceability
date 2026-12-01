import type { ActorType, Origin } from '@agrobays/api-client';
import type { Tone } from '@agrobays/ui/tokens';

export const roleLabels: Record<ActorType, string> = {
  producer: 'Producer',
  aggregator: 'Aggregator',
  processor: 'Processor',
  distributor: 'Distributor',
  transporter: 'Transporter',
  buyer: 'Buyer',
  agent: 'Field agent',
};

export const precisionLooks: Record<Origin['precision']['level'], { label: string; tone: Tone }> = {
  high: { label: 'High', tone: 'success' },
  low: { label: 'Low', tone: 'warning' },
  none: { label: 'None', tone: 'neutral' },
};

export function precisionText(origin: Origin): string {
  const { decimal_places: places, accuracy_m: accuracy } = origin.precision;

  if (places === null) {
    return 'Address only';
  }

  return accuracy === null ? `${places} dp` : `${places} dp · ±${accuracy} m`;
}
