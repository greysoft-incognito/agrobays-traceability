import { Button, Chip, SegmentedLinks } from '@agrobays/ui/web';
import { Plus } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';
import { PageHeaderSkeleton, PanelSkeleton } from '@/components/common/Skeletons';
import { ActorList } from '@/components/registry/ActorList';
import { OriginList } from '@/components/registry/OriginList';
import { OriginsMap } from '@/components/registry/OriginsMap';
import { api, guard } from '@/lib/api';
import { mapStyleUrl } from '@/lib/map';

export const metadata: Metadata = { title: 'Actors and origins' };

type Tab = 'actors' | 'origins';

export default function RegistryPage({ searchParams }: PageProps<'/registry'>) {
  return (
    <Suspense fallback={<RegistrySkeleton />}>
      <Registry searchParams={searchParams} />
    </Suspense>
  );
}

async function Registry({ searchParams }: Pick<PageProps<'/registry'>, 'searchParams'>) {
  const query = await searchParams;
  const tab: Tab = query.tab === 'origins' ? 'origins' : 'actors';
  const page = Math.max(Number(query.page) || 1, 1);
  const client = await api();

  const [summary, actors, origins] = await Promise.all([
    guard(client.actors.summary()),
    tab === 'actors' ? guard(client.actors.list({ page, per_page: 25 })) : null,
    guard(client.origins.list(tab === 'origins' ? { page, per_page: 100 } : { per_page: 1 })),
  ]);

  const pageHref = (target: number) => `/registry?tab=${tab}&page=${target}`;

  return (
    <>
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-2">
          <span className="text-sm text-muted">Participant and actor registry · origin registry</span>
          <h1 className="m-0 text-[34px] leading-tight font-extrabold tracking-[-0.02em]">Actors and origins</h1>
        </div>
        <Button icon={<Plus size={18} />} disabled title="Registration opens with the field app milestone">
          {tab === 'actors' ? 'Register actor' : 'Register origin'}
        </Button>
      </header>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <SegmentedLinks
          label="Registry"
          link={Link}
          active={tab}
          segments={[
            { key: 'actors', label: `Actors · ${summary.total}`, href: '/registry?tab=actors' },
            { key: 'origins', label: `Origins · ${origins.meta.total}`, href: '/registry?tab=origins' },
          ]}
        />
        <div className="flex gap-2">
          <Chip tone="success">{summary.verified} verified</Chip>
          {summary.unverified ? <Chip tone="warning">{summary.unverified} unverified</Chip> : null}
        </div>
      </div>

      {actors ? (
        <ActorList actors={actors.data} meta={actors.meta} pageHref={pageHref} />
      ) : (
        <div className="flex flex-wrap items-stretch gap-5">
          <OriginList origins={origins.data} meta={origins.meta} pageHref={pageHref} />
          <OriginsMap origins={origins.data} styleUrl={mapStyleUrl} />
        </div>
      )}
    </>
  );
}

function RegistrySkeleton() {
  return (
    <>
      <PageHeaderSkeleton />
      <PanelSkeleton className="min-h-[420px]" />
    </>
  );
}
