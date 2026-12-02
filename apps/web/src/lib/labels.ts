import type {
  AccessLevel,
  CommodityStage,
  FilingInputs,
  NewDictionaryKey,
  SubmissionStatus,
  ValueType,
} from '@agrobays/api-client';
import type { Tone } from '@agrobays/ui/tokens';

export const accessLevelLabels: Record<AccessLevel, string> = {
  producer: 'Producer',
  client_admin: 'Client admin',
  buyer_auditor: 'Buyer or auditor',
  operator: 'Agrobays operator',
};

export const stageLabels: Record<CommodityStage, string> = {
  origin: 'Origin',
  production: 'Production',
  harvest: 'Harvest',
  aggregation: 'Aggregation',
  storage: 'Storage',
  processing: 'Processing',
  distribution: 'Distribution',
  buyer: 'Buyer',
};

export const valueTypeLabels: Record<ValueType, string> = {
  string: 'Text',
  number: 'Number',
  integer: 'Whole number',
  boolean: 'Yes or no',
  date: 'Date',
  enum: 'Choice from a list',
  file: 'File',
};

export const subjectLabels: Record<NewDictionaryKey['subjects'][number], string> = {
  actor: 'Actors',
  origin: 'Origins',
  batch: 'Batches',
  site: 'Sites',
};

export const submissionStatusLooks: Record<SubmissionStatus, { label: string; tone: Tone }> = {
  queued: { label: 'Queued', tone: 'neutral' },
  submitted: { label: 'Waiting for reference', tone: 'info' },
  available: { label: 'Registered', tone: 'success' },
  rejected: { label: 'Rejected', tone: 'danger' },
  withdrawn: { label: 'Withdrawn', tone: 'warning' },
  failed: { label: 'Not sent', tone: 'danger' },
};

export const activityTypeLabels: Record<FilingInputs['activity_type'], string> = {
  IMPORT: 'Import into the EU',
  EXPORT: 'Export from the EU',
  DOMESTIC: 'Placing on the EU market',
};

export const environmentLabels: Record<string, string> = {
  acceptance: 'Acceptance (test)',
  production: 'Production',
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
