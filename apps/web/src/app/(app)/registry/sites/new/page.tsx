import { Card } from '@agrobays/ui/web';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { PageHeaderSkeleton, PanelSkeleton } from '@/components/common/Skeletons';
import { BackHeader } from '@/components/registry/BackHeader';
import { SiteForm } from '@/components/registry/SiteForm';
import { AccessPolicy } from '@/lib/access';
import { currentUser } from '@/lib/api';
import { routes } from '@/lib/routes';

export const metadata: Metadata = { title: 'Add site' };

export default function NewSitePage() {
  return (
    <Suspense
      fallback={
        <>
          <PageHeaderSkeleton />
          <PanelSkeleton className="min-h-[480px]" />
        </>
      }
    >
      <NewSite />
    </Suspense>
  );
}

async function NewSite() {
  if (!AccessPolicy.for(await currentUser()).canManageRegistry) {
    notFound();
  }

  return (
    <>
      <BackHeader href={routes.registry('sites')} back="Sites" title="Add site" />
      <Card className="max-w-[880px] p-5 sm:p-7">
        <SiteForm />
      </Card>
    </>
  );
}
