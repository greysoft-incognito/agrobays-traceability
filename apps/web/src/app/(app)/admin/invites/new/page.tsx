import { Card, SegmentedLinks } from '@agrobays/ui/web';
import { ArrowLeft, Building2, MailCheck, PenLine, Ticket } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { EmailInvitesForm } from '@/components/admin/invites/EmailInvitesForm';
import { InviteCodesForm } from '@/components/admin/invites/InviteCodesForm';
import { PageHeaderSkeleton, PanelSkeleton } from '@/components/common/Skeletons';
import { AccessPolicy } from '@/lib/access';
import { api, currentUser, guard } from '@/lib/api';
import { routes } from '@/lib/routes';

export const metadata: Metadata = { title: 'New invites' };

export default function NewInvitesPage({ searchParams }: PageProps<'/admin/invites/new'>) {
  return (
    <Suspense
      fallback={
        <>
          <PageHeaderSkeleton />
          <PanelSkeleton className="min-h-[560px]" />
        </>
      }
    >
      <NewInvites searchParams={searchParams} />
    </Suspense>
  );
}

async function NewInvites({ searchParams }: Pick<PageProps<'/admin/invites/new'>, 'searchParams'>) {
  if (!AccessPolicy.for(await currentUser()).canInviteSignups) {
    notFound();
  }

  const kind = (await searchParams).kind === 'code' ? 'code' : 'email';
  const workspaces = await guard(
    (await api()).workspaces.list({ status: 'active', per_page: 100 }),
  );
  const options = workspaces.data.map(({ id, name }) => ({ id, name }));

  return (
    <>
      <header className="flex flex-col gap-3">
        <Link
          href={routes.invites({ kind })}
          className="flex w-fit items-center gap-1.5 text-sm font-semibold text-muted hover:text-ink"
        >
          <ArrowLeft aria-hidden="true" size={16} />
          Invites
        </Link>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h1 className="m-0 text-[34px] leading-tight font-extrabold tracking-[-0.02em]">
            {kind === 'email' ? 'Invite by email' : 'Generate invite codes'}
          </h1>
          <SegmentedLinks
            label="Invite type"
            link={Link}
            active={kind}
            segments={[
              { key: 'email', label: 'By email', href: routes.newInvites('email') },
              { key: 'code', label: 'Codes', href: routes.newInvites('code') },
            ]}
          />
        </div>
      </header>

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <Card className="p-5 sm:p-8">
          {kind === 'email' ? (
            <EmailInvitesForm workspaces={options} />
          ) : (
            <InviteCodesForm workspaces={options} />
          )}
        </Card>

        <Card tone="forest" as="aside" className="flex flex-col gap-5 p-6 lg:sticky lg:top-6">
          <h2 className="m-0 text-base font-extrabold">How invites work</h2>
          <Point icon={kind === 'email' ? MailCheck : Ticket}>
            {kind === 'email'
              ? 'Each address gets a link that works once, for that address only. Their email counts as verified.'
              : 'People type the code on the sign-up page. Dashes and letter case do not matter.'}
          </Point>
          <Point icon={Building2}>
            Invites work even while open sign-up is off. Pick a workspace and they land in it
            straight after signing up.
          </Point>
          <Point icon={PenLine}>
            {kind === 'email'
              ? 'Reword the email under Settings, in the Sign-up invite message.'
              : 'Withdraw a code from the Invites list at any time to stop it working.'}
          </Point>
        </Card>
      </div>
    </>
  );
}

function Point({
  icon: Icon,
  children,
}: {
  icon: React.ComponentType<{ size?: number; 'aria-hidden'?: boolean | 'true' }>;
  children: React.ReactNode;
}) {
  return (
    <div className="flex gap-3.5">
      <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-white/[.08] text-lime">
        <Icon aria-hidden="true" size={18} />
      </span>
      <p className="m-0 text-[13px] leading-relaxed text-[#C9D6CE]">{children}</p>
    </div>
  );
}
