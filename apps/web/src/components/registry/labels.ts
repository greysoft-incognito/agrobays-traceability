import type { Actor, ActorRole, Origin } from '@agrobays/api-client';
import type { Tone } from '@agrobays/ui/tokens';

export const roleLabels: Record<ActorRole, string> = {
  producer: 'Producer',
  aggregator: 'Aggregator',
  processor: 'Processor',
  distributor: 'Distributor',
  inspector: 'Hygiene inspector',
  buyer: 'Buyer',
};

export const loginLabels: Record<Actor['login_method'], string> = {
  phone_otp: 'Phone · OTP',
  email: 'Email',
  shared_device: 'Shared device',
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
