import { Button, Chip, SegmentedLinks, buttonClasses } from '@agrobays/ui/web';
import { Plus } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';
import { PageHeaderSkeleton, PanelSkeleton } from '@/components/common/Skeletons';
import { ActorList } from '@/components/registry/ActorList';
import { OriginList } from '@/components/registry/OriginList';
import { OriginsMap } from '@/components/registry/OriginsMap';
import { SiteList } from '@/components/registry/SiteList';
import { FormAlert } from '@/components/forms/Field';
import { AccessPolicy } from '@/lib/access';
import { api, currentUser, guard } from '@/lib/api';
import { mapStyleUrl } from '@/lib/map';
import { routes } from '@/lib/routes';

export const metadata: Metadata = { title: 'Actors and origins' };

type Tab = 'actors' | 'origins' | 'sites';

const tabs: Tab[] = ['actors', 'origins', 'sites'];

export default function RegistryPage({ searchParams }: PageProps<'/registry'>) {
  return (
    <Suspense fallback={<RegistrySkeleton />}>
      <Registry searchParams={searchParams} />
    </Suspense>
  );
}

async function Registry({ searchParams }: Pick<PageProps<'/registry'>, 'searchParams'>) {
  const query = await searchParams;
  const tab: Tab = tabs.find((candidate) => candidate === query.tab) ?? 'actors';
  const page = Math.max(Number(query.page) || 1, 1);
  const added = typeof query.added === 'string' ? query.added : null;
  const client = await api();
  const manages = AccessPolicy.for(await currentUser()).canManageRegistry;

  const [summary, actors, origins, sites] = await Promise.all([
    guard(client.actors.summary()),
    tab === 'actors' ? guard(client.actors.list({ page, per_page: 25 })) : null,
    guard(client.origins.list(tab === 'origins' ? { page, per_page: 100 } : { per_page: 1 })),
    guard(client.sites.list(tab === 'sites' ? { page, per_page: 50 } : { per_page: 1 })),
  ]);

  const pageHref = (target: number) => `/registry?tab=${tab}&page=${target}`;

  return (
    <>
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-2">
          <span className="text-sm text-muted">Participant and actor registry · origin registry</span>
          <h1 className="m-0 text-[34px] leading-tight font-extrabold tracking-[-0.02em]">Actors and origins</h1>
        </div>
        {manages && tab === 'origins' ? (
          <Button icon={<Plus size={18} />} disabled title="Register origins from the field app">
            Register origin
          </Button>
        ) : manages ? (
          <Link href={tab === 'sites' ? routes.newSite : routes.newActor} className={buttonClasses('primary')}>
            <Plus aria-hidden="true" size={18} className="text-lime" />
            {tab === 'sites' ? 'Add site' : 'Register actor'}
          </Link>
        ) : null}
      </header>

      {added ? <FormAlert tone="success">{added} was added.</FormAlert> : null}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <SegmentedLinks
          label="Registry"
          link={Link}
          active={tab}
          segments={[
            { key: 'actors', label: `Actors · ${summary.total}`, href: '/registry?tab=actors' },
            { key: 'origins', label: `Origins · ${origins.meta.total}`, href: '/registry?tab=origins' },
            { key: 'sites', label: `Sites · ${sites.meta.total}`, href: '/registry?tab=sites' },
          ]}
        />
        <div className="flex gap-2">
          <Chip tone="success">{summary.verified} verified</Chip>
          {summary.unverified ? <Chip tone="warning">{summary.unverified} unverified</Chip> : null}
        </div>
      </div>

      {actors ? (
        <ActorList actors={actors.data} meta={actors.meta} pageHref={pageHref} linkable={manages} />
      ) : tab === 'sites' ? (
        <SiteList sites={sites.data} meta={sites.meta} pageHref={pageHref} />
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
