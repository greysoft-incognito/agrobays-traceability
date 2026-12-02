import { Card } from '@agrobays/ui/web';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { PageHeaderSkeleton, PanelSkeleton } from '@/components/common/Skeletons';
import { CommodityForm } from '@/components/workspace/CommodityForm';
import { SetupHeader } from '@/components/workspace/SetupHeader';
import { AccessPolicy } from '@/lib/access';
import { api, currentUser, guard } from '@/lib/api';
import { routes } from '@/lib/routes';

export const metadata: Metadata = { title: 'Edit commodity' };

export default function EditCommodityPage({ params }: PageProps<'/workspace/commodities/[key]'>) {
  return (
    <Suspense
      fallback={
        <>
          <PageHeaderSkeleton />
          <PanelSkeleton className="min-h-[520px]" />
        </>
      }
    >
      <EditCommodity params={params} />
    </Suspense>
  );
}

async function EditCommodity({
  params,
}: Pick<PageProps<'/workspace/commodities/[key]'>, 'params'>) {
  if (!AccessPolicy.for(await currentUser()).canSetUpWorkspace) {
    notFound();
  }

  const { key } = await params;
  const commodities = await guard((await api()).commodities.list({ per_page: 50 }));
  const commodity = commodities.data.find((candidate) => candidate.key === decodeURIComponent(key));

  if (!commodity) {
    notFound();
  }

  return (
    <>
      <SetupHeader back={routes.workspaceSetup('commodities')} title={commodity.name} />
      <Card className="max-w-3xl p-5 sm:p-7">
        <CommodityForm commodity={commodity} />
      </Card>
    </>
  );
}
