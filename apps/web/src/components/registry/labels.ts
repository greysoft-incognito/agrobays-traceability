import type { ActorType, Origin, SiteKind, VerificationStatus } from '@agrobays/api-client';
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

export const siteKindLabels: Record<SiteKind, string> = {
  farm: 'Farm',
  collection_point: 'Collection point',
  cold_room: 'Cold room',
  depot: 'Depot',
  office: 'Office',
};

export const verificationLooks: Record<VerificationStatus, { label: string; tone: Tone }> = {
  verified: { label: 'Verified', tone: 'success' },
  unverified: { label: 'Unverified', tone: 'warning' },
  rejected: { label: 'Rejected', tone: 'danger' },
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
