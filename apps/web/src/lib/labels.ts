import type { AccessLevel } from '@agrobays/api-client';

export const accessLevelLabels: Record<AccessLevel, string> = {
  producer: 'Producer',
  client_admin: 'Client admin',
  buyer_auditor: 'Buyer or auditor',
  operator: 'Agrobays operator',
};
