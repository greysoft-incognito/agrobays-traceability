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

export const metadata: Metadata = { title: 'Edit field' };

export default function EditFieldPage({ params }: PageProps<'/workspace/fields/[key]'>) {
  return (
    <Suspense
      fallback={
        <>
          <PageHeaderSkeleton />
          <PanelSkeleton className="min-h-[520px]" />
        </>
      }
    >
      <EditField params={params} />
    </Suspense>
  );
}

async function EditField({ params }: Pick<PageProps<'/workspace/fields/[key]'>, 'params'>) {
  if (!AccessPolicy.for(await currentUser()).canSetUpWorkspace) {
    notFound();
  }

  const key = decodeURIComponent((await params).key);
  const dictionary = await guard((await api()).profiles.dictionary({ per_page: 100 }));
  const field = dictionary.data.find((candidate) => candidate.key === key);

  if (!field || field.owner !== 'core') {
    notFound();
  }

  return (
    <>
      <SetupHeader back={routes.workspaceSetup('fields')} title={field.label} />
      <Card className="max-w-3xl p-5 sm:p-7">
        <FieldForm
          field={field}
          groups={[...new Set(dictionary.data.map((entry) => entry.group))]}
        />
      </Card>
    </>
  );
}
