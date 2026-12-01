import type { AccessLevel, CommodityStage, NewDictionaryKey, ValueType } from '@agrobays/api-client';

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

