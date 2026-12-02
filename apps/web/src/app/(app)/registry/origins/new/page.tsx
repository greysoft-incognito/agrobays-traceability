import { Card } from '@agrobays/ui/web';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { PageHeaderSkeleton, PanelSkeleton } from '@/components/common/Skeletons';
import { BackHeader } from '@/components/registry/BackHeader';
import { RegisterOriginForm } from '@/components/registry/RegisterOriginForm';
import { AccessPolicy } from '@/lib/access';
import { api, currentUser, guard } from '@/lib/api';
import { mapStyleUrl } from '@/lib/map';
import { routes } from '@/lib/routes';

export const metadata: Metadata = { title: 'Register origin' };

export default function NewOriginPage({ searchParams }: PageProps<'/registry/origins/new'>) {
  return (
    <Suspense
      fallback={
        <>
          <PageHeaderSkeleton />
          <PanelSkeleton className="min-h-[720px]" />
        </>
      }
    >
      <NewOrigin searchParams={searchParams} />
    </Suspense>
  );
}

async function NewOrigin({
  searchParams,
}: Pick<PageProps<'/registry/origins/new'>, 'searchParams'>) {
  if (!AccessPolicy.for(await currentUser()).canManageRegistry) {
    notFound();
  }

  const { actor } = await searchParams;
  const client = await api();
  const [actors, sites] = await Promise.all([
    guard(client.actors.list({ type: 'producer', per_page: 100 })),
    guard(client.sites.list({ per_page: 100 })),
  ]);
  const chosen = typeof actor === 'string' ? actor : '';
  const options = actors.data.map((item) => ({
    value: item.id,
    label: `${item.display_name} · ${item.code}`,
  }));

  if (chosen && !options.some((option) => option.value === chosen)) {
    const found = await guard(client.actors.find(chosen));

    options.unshift({
      value: found.id,
      label: `${found.identity?.legal_name ?? `Actor ${found.pseudonym}`} · ${found.code}`,
    });
  }

  return (
    <>
      <BackHeader
        href={chosen ? routes.actor(chosen) : routes.registry('origins')}
        back={chosen ? 'Actor record' : 'Origins'}
        title="Register origin"
      />
      <Card className="max-w-[1040px] p-5 sm:p-7">
        <RegisterOriginForm
          actors={options}
          sites={sites.data}
          actorId={chosen}
          styleUrl={mapStyleUrl}
        />
      </Card>
    </>
  );
}
