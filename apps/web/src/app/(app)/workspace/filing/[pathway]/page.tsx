import { Card } from '@agrobays/ui/web';
import { ShieldCheck } from 'lucide-react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { PageHeaderSkeleton, PanelSkeleton } from '@/components/common/Skeletons';
import { CredentialsForm } from '@/components/filing/CredentialsForm';
import { FormAlert } from '@/components/forms/Field';
import { SetupHeader } from '@/components/workspace/SetupHeader';
import { AccessPolicy } from '@/lib/access';
import { api, currentUser, guard } from '@/lib/api';
import { environmentLabels } from '@/lib/labels';
import { routes } from '@/lib/routes';

export const metadata: Metadata = { title: 'Filing credentials' };

export default function FilingCredentialsPage({
  params,
}: PageProps<'/workspace/filing/[pathway]'>) {
  return (
    <Suspense
      fallback={
        <>
          <PageHeaderSkeleton />
          <PanelSkeleton className="min-h-[420px]" />
        </>
      }
    >
      <FilingCredentials params={params} />
    </Suspense>
  );
}

async function FilingCredentials({
  params,
}: Pick<PageProps<'/workspace/filing/[pathway]'>, 'params'>) {
  if (!AccessPolicy.for(await currentUser()).canManageFilingCredentials) {
    notFound();
  }

  const { pathway: key } = await params;
  const pathways = await guard((await api()).submissions.pathways());
  const pathway = pathways.data.find((candidate) => candidate.pathway === key);

  if (!pathway) {
    notFound();
  }

  return (
    <>
      <SetupHeader back={routes.workspaceSetup('filing')} title={`${pathway.label} credentials`} />

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <Card className="flex flex-col gap-5 p-5 sm:p-7">
          {pathway.configured && pathway.environment ? (
            <FormAlert tone="success">
              Saved for{' '}
              {(environmentLabels[pathway.environment] ?? pathway.environment).toLowerCase()}.
              Saving again replaces them.
            </FormAlert>
          ) : null}
          <CredentialsForm pathway={pathway} />
        </Card>

        <Card tone="forest" as="aside" className="flex flex-col gap-4 p-6">
          <span className="flex size-12 items-center justify-center rounded-2xl bg-lime text-forest">
            <ShieldCheck aria-hidden="true" size={22} />
          </span>
          <h2 className="m-0 text-base font-extrabold">Where to find them</h2>
          <ol className="m-0 flex list-decimal flex-col gap-2.5 pl-5 marker:font-bold marker:text-lime text-[13px] leading-relaxed text-[#C9D6CE]">
            <li>Register the company in TRACES as an EUDR operator or trader with EU Login.</li>
            <li>In the TRACES user profile, request Web Services Access.</li>
            <li>Once granted, copy the authentication key and the client id shown there.</li>
          </ol>
          <p className="m-0 text-[13px] leading-relaxed text-[#C9D6CE]">
            Acceptance and production are separate registrations. Each workspace files under its own
            account.
          </p>
        </Card>
      </div>
    </>
  );
}
