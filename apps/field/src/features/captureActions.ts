import type { Href } from 'expo-router';
import {
  Bird,
  Boxes,
  HandCoins,
  ClipboardCheck,
  MapPin,
  Package,
  Snowflake,
  Sprout,
  Truck,
  type LucideIcon,
} from 'lucide-react-native';

import type { TaskKind } from '@/data/TaskRepository';

export type CaptureAction = {
  kind: TaskKind;
  label: string;
  icon: LucideIcon;
  href: (code?: string | null) => Href;
};

/** Every capture flow the field app offers, in chain order. */
export const captureActions: CaptureAction[] = [
  { kind: 'origin', label: 'Walk a farm boundary', icon: MapPin, href: () => '/origin' },
  {
    kind: 'production',
    label: 'Record production',
    icon: Bird,
    href: (origin) => ({ pathname: '/production', params: origin ? { origin } : {} }),
  },
  { kind: 'collect', label: 'Record collection', icon: Sprout, href: () => '/collect' },
  {
    kind: 'receive',
    label: 'Receive crates',
    icon: Boxes,
    href: (code) => ({ pathname: '/receive', params: code ? { code } : {} }),
  },
  {
    kind: 'storage',
    label: 'Cold room',
    icon: Snowflake,
    href: (code) => ({ pathname: '/storage', params: code ? { code } : {} }),
  },
  {
    kind: 'grade',
    label: 'Check and grade',
    icon: ClipboardCheck,
    href: (code) => ({ pathname: '/grade', params: code ? { code } : {} }),
  },
  {
    kind: 'pack',
    label: 'Pack and label',
    icon: Package,
    href: (code) => ({ pathname: '/pack', params: code ? { code } : {} }),
  },
  { kind: 'dispatch', label: 'Dispatch', icon: Truck, href: () => '/dispatch' },
  {
    kind: 'deliver',
    label: 'Hand over to buyer',
    icon: HandCoins,
    href: (code) => ({ pathname: '/deliver', params: code ? { add: code } : {} }),
  },
];

export function actionFor(kind: TaskKind): CaptureAction {
  return captureActions.find((action) => action.kind === kind) ?? captureActions[0];
}
