import { Card } from '@agrobays/ui/web';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { PageHeaderSkeleton, PanelSkeleton } from '@/components/common/Skeletons';
import { FieldForm } from '@/components/workspace/FieldForm';
import { SetupHeader } from '@/components/workspace/SetupHeader';
import { AccessPolicy } from '@/lib/access';
import { api, currentUser, guard } from '@/lib/api';
import { routes } from '@/lib/routes';

export const metadata: Metadata = { title: 'Add field' };

export default function NewFieldPage() {
  return (
    <Suspense
      fallback={
        <>
          <PageHeaderSkeleton />
          <PanelSkeleton className="min-h-[520px]" />
        </>
      }
    >
      <NewField />
    </Suspense>
  );
}

async function NewField() {
  if (!AccessPolicy.for(await currentUser()).canSetUpWorkspace) {
    notFound();
  }

  const dictionary = await guard((await api()).profiles.dictionary({ per_page: 100 }));

  return (
    <>
      <SetupHeader back={routes.workspaceSetup('fields')} title="Add field" />
      <Card className="max-w-3xl p-5 sm:p-7">
        <FieldForm groups={[...new Set(dictionary.data.map((key) => key.group))]} />
      </Card>
    </>
  );
}
