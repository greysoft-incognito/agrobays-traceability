import type { ActorType, SiteKind } from '@agrobays/api-client';
import {
  Building2,
  Container,
  Factory,
  PackageOpen,
  ShoppingBag,
  Snowflake,
  Sprout,
  Truck,
  UserRoundSearch,
  Warehouse,
  Wheat,
} from 'lucide-react';
import type { Choice } from '@/components/forms/ChoiceCards';
import { roleLabels, siteKindLabels } from './labels';

const actorDetails: Record<ActorType, Omit<Choice, 'value' | 'label'>> = {
  producer: {
    detail: 'Farms or raises what enters the chain',
    icon: Sprout,
    tone: 'bg-success-bg text-success-ink',
  },
  aggregator: {
    detail: 'Collects from several producers',
    icon: Warehouse,
    tone: 'bg-info-bg text-info-ink',
  },
  processor: {
    detail: 'Grades, packs or transforms lots',
    icon: Factory,
    tone: 'bg-lime-soft text-forest-soft',
  },
  distributor: {
    detail: 'Sells on to buyers and shops',
    icon: PackageOpen,
    tone: 'bg-warning-bg text-warning-ink',
  },
  transporter: {
    detail: 'Moves goods between sites',
    icon: Truck,
    tone: 'bg-subtle text-ink-soft',
  },
  buyer: {
    detail: 'Receives crates at the end of the chain',
    icon: ShoppingBag,
    tone: 'bg-danger-bg text-danger-ink',
  },
  agent: {
    detail: 'Captures records in the field',
    icon: UserRoundSearch,
    tone: 'bg-info-bg text-info-ink',
  },
};

export const actorTypeChoices: (Choice & { value: ActorType })[] = (
  Object.keys(roleLabels) as ActorType[]
).map((value) => ({ value, label: roleLabels[value], ...actorDetails[value] }));

const siteDetails: Record<SiteKind, Omit<Choice, 'value' | 'label'>> = {
  farm: { detail: 'Where production happens', icon: Wheat, tone: 'bg-success-bg text-success-ink' },
  collection_point: {
    detail: 'Where harvests are received',
    icon: Warehouse,
    tone: 'bg-info-bg text-info-ink',
  },
  cold_room: { detail: 'Chilled storage', icon: Snowflake, tone: 'bg-info-bg text-info-ink' },
  depot: {
    detail: 'Holds stock before dispatch',
    icon: Container,
    tone: 'bg-warning-bg text-warning-ink',
  },
  office: { detail: 'Admin only, no goods', icon: Building2, tone: 'bg-subtle text-ink-soft' },
};

export const siteKindChoices: (Choice & { value: SiteKind })[] = (
  Object.keys(siteKindLabels) as SiteKind[]
).map((value) => ({ value, label: siteKindLabels[value], ...siteDetails[value] }));
