import type { AccessLevel } from '@agrobays/api-client';
import { Building2, Eye, ShieldCheck, Sprout } from 'lucide-react';
import type { Choice } from '@/components/forms/ChoiceCards';
import { accessLevelLabels } from '@/lib/labels';

/** Each access level with what it can see, in the order the Access page shows them. */
export const accessLevels: (Choice & { value: AccessLevel })[] = [
  {
    value: 'producer',
    label: accessLevelLabels.producer,
    detail: 'Only the records they submitted',
    icon: Sprout,
    tone: 'bg-success-bg text-success-ink',
  },
  {
    value: 'client_admin',
    label: accessLevelLabels.client_admin,
    detail: 'Everything inside this workspace',
    icon: Building2,
    tone: 'bg-info-bg text-info-ink',
  },
  {
    value: 'buyer_auditor',
    label: accessLevelLabels.buyer_auditor,
    detail: 'Location and commodity data; producers as pseudonyms',
    icon: Eye,
    tone: 'bg-warning-bg text-warning-ink',
  },
  {
    value: 'operator',
    label: accessLevelLabels.operator,
    detail: 'All workspaces, every access logged',
    icon: ShieldCheck,
    tone: 'bg-lime text-forest',
  },
];
