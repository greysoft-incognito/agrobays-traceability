import { Card } from '@agrobays/ui/web';
import { ArrowLeft, KeyRound, Smartphone } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { InviteMemberForm } from '@/components/access/InviteMemberForm';
import { PageHeaderSkeleton, PanelSkeleton } from '@/components/common/Skeletons';
import { AccessPolicy } from '@/lib/access';
import { currentUser } from '@/lib/api';
import { routes } from '@/lib/routes';

export const metadata: Metadata = { title: 'Invite member' };

export default function InviteMemberPage() {
  return (
    <Suspense
      fallback={
        <>
          <PageHeaderSkeleton />
          <PanelSkeleton className="min-h-[520px]" />
        </>
      }
    >
      <InviteMember />
    </Suspense>
  );
}

async function InviteMember() {
  if (!AccessPolicy.for(await currentUser()).canManageMembers) {
    notFound();
  }

  return (
    <>
      <header className="flex flex-col gap-3">
        <Link
          href={routes.access}
          className="flex w-fit items-center gap-1.5 text-sm font-semibold text-muted hover:text-ink"
        >
          <ArrowLeft aria-hidden="true" size={16} />
          Access and workspace
        </Link>
        <h1 className="m-0 text-[34px] leading-tight font-extrabold tracking-[-0.02em]">
          Invite member
        </h1>
      </header>

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <Card className="p-5 sm:p-7">
          <InviteMemberForm />
        </Card>

        <Card tone="forest" as="aside" className="flex flex-col gap-5 p-6">
          <h2 className="m-0 text-base font-extrabold">How they get in</h2>
          <div className="flex gap-3.5">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-lime text-forest">
              <Smartphone aria-hidden="true" size={18} />
            </span>
            <p className="m-0 text-[13px] leading-relaxed text-[#C9D6CE]">
              With a phone number they sign in to the field app with a one-time code. No password to
              remember.
            </p>
          </div>
          <div className="flex gap-3.5">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-white/[.08] text-lime">
              <KeyRound aria-hidden="true" size={18} />
            </span>
            <p className="m-0 text-[13px] leading-relaxed text-[#C9D6CE]">
              With an email they set a password from the sign-in page. Someone who already has an
              account keeps it and gains this workspace.
            </p>
          </div>
        </Card>
      </div>
    </>
  );
}
