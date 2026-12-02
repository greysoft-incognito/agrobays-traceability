import type { AccessLevel } from '@agrobays/api-client';

export const accessLevelLabels: Record<AccessLevel, string> = {
  producer: 'Producer',
  client_admin: 'Client admin',
  buyer_auditor: 'Buyer or auditor',
  operator: 'Agrobays operator',
};

export const eventTypeLabels: Record<string, string> = {
  'origin.registered': 'Origin registered',
  'production.recorded': 'Production recorded',
  'harvest.collected': 'Harvest collected',
  'lot.received': 'Lot received',
  'storage.recorded': 'Storage recorded',
  'lot.graded': 'Lot graded',
  'crates.packed': 'Crates packed',
  'labels.printed': 'Labels printed',
  'dispatch.sent': 'Dispatch sent',
  'crate.assigned': 'Crate assigned',
  'entry.corrected': 'Correction',
};

export const eventFlagLabels: Record<string, string> = {
  over_allocated: 'Over-allocated',
  mass_balance_mismatch: 'Mass balance mismatch',
  quantity_mismatch: 'Quantity mismatch',
  unit_mismatch: 'Unit mismatch',
  unknown_grade: 'Unknown grade',
  already_dispatched: 'Already dispatched',
  fact_rejected: 'Fact rejected',
  orphaned_batch: 'Unknown batch',
};
