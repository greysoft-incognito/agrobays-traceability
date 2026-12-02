import { Card } from '@agrobays/ui/web';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { PageHeaderSkeleton, PanelSkeleton } from '@/components/common/Skeletons';
import { CommodityForm } from '@/components/workspace/CommodityForm';
import { SetupHeader } from '@/components/workspace/SetupHeader';
import { AccessPolicy } from '@/lib/access';
import { currentUser } from '@/lib/api';
import { routes } from '@/lib/routes';

export const metadata: Metadata = { title: 'Add commodity' };

export default function NewCommodityPage() {
  return (
    <Suspense
      fallback={
        <>
          <PageHeaderSkeleton />
          <PanelSkeleton className="min-h-[520px]" />
        </>
      }
    >
      <NewCommodity />
    </Suspense>
  );
}

async function NewCommodity() {
  if (!AccessPolicy.for(await currentUser()).canSetUpWorkspace) {
    notFound();
  }

  return (
    <>
      <SetupHeader back={routes.workspaceSetup('commodities')} title="Add commodity" />
      <Card className="max-w-3xl p-5 sm:p-7">
        <CommodityForm />
      </Card>
    </>
  );
}
