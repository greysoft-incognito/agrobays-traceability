import { Card } from '@agrobays/ui/web';
import { Lock, ShieldCheck } from 'lucide-react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { PageHeaderSkeleton, PanelSkeleton } from '@/components/common/Skeletons';
import { BackHeader } from '@/components/registry/BackHeader';
import { RegisterActorForm } from '@/components/registry/RegisterActorForm';
import { AccessPolicy } from '@/lib/access';
import { api, currentUser, guard } from '@/lib/api';
import { routes } from '@/lib/routes';

export const metadata: Metadata = { title: 'Register actor' };

export default function NewActorPage() {
  return (
    <Suspense
      fallback={
        <>
          <PageHeaderSkeleton />
          <PanelSkeleton className="min-h-[640px]" />
        </>
      }
    >
      <NewActor />
    </Suspense>
  );
}

async function NewActor() {
  if (!AccessPolicy.for(await currentUser()).canManageRegistry) {
    notFound();
  }

  const sites = await guard((await api()).sites.list({ per_page: 100 }));

  return (
    <>
      <BackHeader
        href={routes.registry('actors')}
        back="Actors and origins"
        title="Register actor"
      />

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <Card className="p-5 sm:p-7">
          <RegisterActorForm sites={sites.data} />
        </Card>

        <Card tone="forest" as="aside" className="flex flex-col gap-5 p-6">
          <h2 className="m-0 text-base font-extrabold">What happens next</h2>
          <div className="flex gap-3.5">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-lime text-forest">
              <ShieldCheck aria-hidden="true" size={18} />
            </span>
            <p className="m-0 text-[13px] leading-relaxed text-[#C9D6CE]">
              New actors start unverified. Verify them once you have checked their documents, so
              their batches count toward validation.
            </p>
          </div>
          <div className="flex gap-3.5">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-white/[.08] text-lime">
              <Lock aria-hidden="true" size={18} />
            </span>
            <p className="m-0 text-[13px] leading-relaxed text-[#C9D6CE]">
              They get a code and a pseudonym. Names, phones and ID numbers are encrypted and only
              client admins and operators can read them.
            </p>
          </div>
        </Card>
      </div>
    </>
  );
}
