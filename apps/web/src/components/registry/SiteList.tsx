import type { PaginationMeta, Site } from '@agrobays/api-client';
import { Card, Chip, cn } from '@agrobays/ui/web';
import { Pagination } from '@/components/common/Pagination';
import { siteKindChoices } from './choices';

export function SiteList({
  sites,
  meta,
  pageHref,
}: {
  sites: Site[];
  meta: PaginationMeta;
  pageHref: (page: number) => string;
}) {
  if (!sites.length) {
    return (
      <Card className="p-7 text-sm text-muted">
        No sites yet. Add the farms, collection points and stores your actors work from.
      </Card>
    );
  }

  return (
    <Card aria-label="Sites" className="flex flex-col gap-1 p-3">
      <ul className="m-0 grid list-none gap-1 p-0 md:grid-cols-2">
        {sites.map((site) => {
          const choice = siteKindChoices.find((candidate) => candidate.value === site.kind)!;
          const Icon = choice.icon;

          return (
            <li
              key={site.id}
              className="flex items-center gap-3.5 rounded-2xl px-4 py-3.5 hover:bg-subtle"
            >
              <span
                aria-hidden="true"
                className={cn(
                  'flex size-11 shrink-0 items-center justify-center rounded-[14px]',
                  choice.tone,
                )}
              >
                <Icon size={20} />
              </span>
              <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                <span className="truncate text-[15px] font-bold">{site.name}</span>
                <span className="font-mono text-xs text-muted">{site.code}</span>
              </div>
              <Chip>{choice.label}</Chip>
            </li>
          );
        })}
      </ul>
      <Pagination meta={meta} href={pageHref} noun="sites" />
    </Card>
  );
}
