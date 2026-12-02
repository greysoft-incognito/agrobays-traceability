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
import type { MessageKey } from '@/i18n/Translator';

export type CaptureAction = {
  kind: TaskKind;
  label: MessageKey;
  icon: LucideIcon;
  href: (code?: string | null) => Href;
};

/** Every capture flow the field app offers, in chain order. */
export const captureActions: CaptureAction[] = [
  { kind: 'origin', label: 'actions.origin', icon: MapPin, href: () => '/origin' },
  {
    kind: 'production',
    label: 'actions.production',
    icon: Bird,
    href: (origin) => ({ pathname: '/production', params: origin ? { origin } : {} }),
  },
  { kind: 'collect', label: 'actions.collect', icon: Sprout, href: () => '/collect' },
  {
    kind: 'receive',
    label: 'actions.receive',
    icon: Boxes,
    href: (code) => ({ pathname: '/receive', params: code ? { code } : {} }),
  },
  {
    kind: 'storage',
    label: 'actions.storage',
    icon: Snowflake,
    href: (code) => ({ pathname: '/storage', params: code ? { code } : {} }),
  },
  {
    kind: 'grade',
    label: 'actions.grade',
    icon: ClipboardCheck,
    href: (code) => ({ pathname: '/grade', params: code ? { code } : {} }),
  },
  {
    kind: 'pack',
    label: 'actions.pack',
    icon: Package,
    href: (code) => ({ pathname: '/pack', params: code ? { code } : {} }),
  },
  { kind: 'dispatch', label: 'actions.dispatch', icon: Truck, href: () => '/dispatch' },
  {
    kind: 'deliver',
    label: 'actions.deliver',
    icon: HandCoins,
    href: (code) => ({ pathname: '/deliver', params: code ? { add: code } : {} }),
  },
];

export function actionFor(kind: TaskKind): CaptureAction {
  return captureActions.find((action) => action.kind === kind) ?? captureActions[0];
}
