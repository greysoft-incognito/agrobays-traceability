import type { Origin, PaginationMeta } from '@agrobays/api-client';
import { Card, Chip, cn } from '@agrobays/ui/web';
import { Factory, MapPin, Hexagon } from 'lucide-react';
import { Pagination } from '@/components/common/Pagination';
import { precisionLooks, precisionText } from './labels';

const kindIcons = { point: MapPin, polygon: Hexagon, facility: Factory };

export function OriginList({
  origins,
  meta,
  pageHref,
}: {
  origins: Origin[];
  meta: PaginationMeta;
  pageHref: (page: number) => string;
}) {
  return (
    <Card aria-label="Origins" className="flex flex-[3_1_520px] flex-col gap-0.5 overflow-x-auto p-3">
      <ul className="m-0 flex min-w-[560px] list-none flex-col gap-0.5 p-0">
        {origins.map((origin) => {
          const look = precisionLooks[origin.precision.level];
          const Icon = origin.precision.decimal_places === null ? Factory : kindIcons[origin.kind === 'facility' ? 'point' : origin.kind];

          return (
            <li
              key={origin.id}
              className={cn(
                'grid grid-cols-[48px_minmax(0,2fr)_minmax(0,1.2fr)_minmax(0,1.2fr)_auto] items-center gap-4 rounded-2xl px-4 py-3.5',
                origin.precision.level === 'low' ? 'bg-[#FFFAEE]' : 'hover:bg-subtle',
              )}
            >
              <span
                aria-hidden="true"
                className={cn(
                  'flex size-11 items-center justify-center rounded-[14px]',
                  origin.precision.level === 'low' ? 'bg-warning-bg text-warning-ink' : 'bg-lime-soft text-forest-soft',
                )}
              >
                <Icon size={18} />
              </span>
              <div className="flex min-w-0 flex-col gap-0.5">
                <span className="truncate text-[15px] font-bold">{origin.name}</span>
                <span className="font-mono text-xs text-muted">{origin.code}</span>
              </div>
              <span className="text-[13px] text-muted">{origin.kind_label}</span>
              <span className="font-mono text-[13px] text-ink-soft">{precisionText(origin)}</span>
              <Chip tone={look.tone}>{look.label}</Chip>
            </li>
          );
        })}
      </ul>
      <Pagination meta={meta} href={pageHref} noun="origins" />
      <p className="m-0 px-4 pt-2 pb-2 text-[13px] text-muted">
        Precision is stored exactly as captured and never rounded up. If a profile needs more, the
        gap report says so.
      </p>
    </Card>
  );
}
