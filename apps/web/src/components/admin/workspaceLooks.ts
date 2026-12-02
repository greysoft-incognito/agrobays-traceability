import type { CommodityTemplate, Profile } from '@agrobays/api-client';
import {
  Egg,
  Layers,
  Package,
  ShieldCheck,
  Trees,
  Truck,
  Wheat,
  type LucideIcon,
} from 'lucide-react';
import type { Choice } from '@/components/forms/ChoiceCards';

const commodityIcons: Record<string, LucideIcon> = { eggs: Egg, maize: Wheat };

const profileIcons: Record<string, LucideIcon> = {
  'domestic-movement': Truck,
  'eu-deforestation': Trees,
  'us-food-safety': ShieldCheck,
};

export function commodityIcon(key: string | null): LucideIcon {
  return (key && commodityIcons[key]) || Package;
}

export function commodityChoices(templates: CommodityTemplate[]): Choice[] {
  return templates.map((template) => ({
    value: template.key,
    label: template.name,
    detail: `Counted in ${template.unit} · ${template.dictionary_keys} field form entries`,
    icon: commodityIcon(template.key),
    tone: 'bg-lime text-forest',
  }));
}

export function profileChoices(profiles: Profile[]): Choice[] {
  return profiles.map((profile) => ({
    value: profile.slug,
    label: profile.name,
    detail: profile.description,
    icon: profileIcons[profile.slug] ?? Layers,
    tone: 'bg-success-bg text-success-ink',
  }));
}
