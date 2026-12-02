import type { InviteKind, InviteStatus, SignupInvite } from '@agrobays/api-client';
import { Card, Chip, PageHeader, SegmentedLinks, buttonClasses, cn } from '@agrobays/ui/web';
import {
  Building2,
  CalendarClock,
  Layers,
  Mail,
  MailPlus,
  Search,
  Ticket,
  TicketPlus,
  X,
} from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { CopyButton } from '@/components/admin/invites/CopyButton';
import { InviteRowActions } from '@/components/admin/invites/InviteRowActions';
import { formatCode, inviteStatusLooks } from '@/components/admin/invites/inviteLooks';
import { Pagination } from '@/components/common/Pagination';
import { PageHeaderSkeleton, PanelSkeleton } from '@/components/common/Skeletons';
import { AccessPolicy } from '@/lib/access';
import { api, currentUser, guard } from '@/lib/api';
import { dayDate } from '@/lib/format';
import { accessLevelLabels } from '@/lib/labels';
import { routes } from '@/lib/routes';

export const metadata: Metadata = { title: 'Invites' };

const kinds: InviteKind[] = ['email', 'code'];

const statusFilters = ['all', 'active', 'used', 'expired', 'revoked'] as const;

type StatusFilter = (typeof statusFilters)[number];

export default function InvitesPage({ searchParams }: PageProps<'/admin/invites'>) {
  return (
    <Suspense
      fallback={
        <>
          <PageHeaderSkeleton />
          <PanelSkeleton className="min-h-[480px]" />
        </>
      }
    >
      <Invites searchParams={searchParams} />
    </Suspense>
  );
}

async function Invites({ searchParams }: Pick<PageProps<'/admin/invites'>, 'searchParams'>) {
  if (!AccessPolicy.for(await currentUser()).canInviteSignups) {
    notFound();
  }

  const query = await searchParams;
  const kind: InviteKind = kinds.find((candidate) => candidate === query.kind) ?? 'email';
  const status: StatusFilter =
    statusFilters.find((candidate) => candidate === query.status) ?? 'all';
  const search = typeof query.search === 'string' ? query.search.trim() : '';
  const batch = typeof query.batch === 'string' ? query.batch : '';
  const page = Math.max(Number(query.page) || 1, 1);
  const filter = {
    kind,
    status: status === 'all' ? undefined : (status as InviteStatus),
    search: search || undefined,
    batch: batch || undefined,
  };
  const invites = await guard((await api()).invites.list({ ...filter, page, per_page: 25 }));

  return (
    <>
      <PageHeader
        eyebrow="Platform admin · sign-ups"
        title="Invites"
        actions={
          <div className="flex flex-wrap gap-3">
            <Link href={routes.newInvites('code')} className={buttonClasses('soft')}>
              <TicketPlus aria-hidden="true" size={18} />
              Generate codes
            </Link>
            <Link href={routes.newInvites('email')} className={buttonClasses('primary')}>
              <MailPlus aria-hidden="true" size={18} className="text-lime" />
              Invite by email
            </Link>
          </div>
        }
      />

      <p className="-mt-2 m-0 max-w-2xl text-sm leading-relaxed text-muted">
        Invited people can create an account even while open sign-up is off in Settings. An email
        invite works once for that address; a code works for as many people as you allow.
      </p>

      <div className="flex flex-wrap items-center gap-3">
        <SegmentedLinks
          label="Invite type"
          link={Link}
          active={kind}
          segments={[
            { key: 'email', label: 'Email invites', href: routes.invites({ kind: 'email' }) },
            { key: 'code', label: 'Codes', href: routes.invites({ kind: 'code' }) },
          ]}
        />
        <form
          action="/admin/invites"
          className="flex h-12 min-w-0 flex-1 basis-64 items-center gap-3 rounded-2xl bg-surface px-4 shadow-card"
        >
          <Search aria-hidden="true" size={18} className="text-muted" />
          <input type="hidden" name="kind" value={kind} />
          {filter.status ? <input type="hidden" name="status" value={filter.status} /> : null}
          <input
            name="search"
            type="search"
            defaultValue={search}
            aria-label="Search invites"
            placeholder={kind === 'email' ? 'Search by email' : 'Search by code'}
            className="h-full min-w-0 flex-1 border-0 bg-transparent text-[15px] font-medium text-ink outline-none placeholder:text-label"
          />
        </form>
        <SegmentedLinks
          label="Status"
          link={Link}
          active={status}
          className="overflow-x-auto"
          segments={statusFilters.map((key) => ({
            key,
            label: key === 'all' ? 'All' : inviteStatusLooks[key].label,
            href: routes.invites({ ...filter, status: key === 'all' ? undefined : key }),
          }))}
        />
      </div>

      {batch ? (
        <div className="flex flex-wrap items-center gap-3 rounded-2xl bg-lime/40 px-4 py-3 text-sm">
          <Layers aria-hidden="true" size={18} className="text-forest" />
          <span className="font-semibold text-ink">Showing one batch of codes</span>
          <span className="font-mono text-xs text-muted">{batch.slice(0, 8)}</span>
          <Link
            href={routes.invites({ ...filter, batch: undefined })}
            className="ml-auto flex items-center gap-1 text-[13px] font-semibold text-forest-soft hover:text-forest"
          >
            <X aria-hidden="true" size={14} />
            Show all codes
          </Link>
        </div>
      ) : null}

      <Card className="flex flex-col gap-2 p-3 sm:p-4">
        {invites.data.length ? (
          <ul className="m-0 flex list-none flex-col p-0">
            {invites.data.map((invite) =>
              invite.kind === 'email' ? (
                <EmailRow key={invite.id} invite={invite} />
              ) : (
                <CodeRow key={invite.id} invite={invite} />
              ),
            )}
          </ul>
        ) : (
          <Empty kind={kind} filtered={Boolean(search || filter.status || batch)} />
        )}
        <Pagination
          meta={invites.meta}
          noun="invites"
          href={(next) => routes.invites({ ...filter, page: next })}
        />
      </Card>
    </>
  );
}

function Placement({ invite }: { invite: SignupInvite }) {
  return (
    <span className="flex items-center gap-1.5">
      <Building2 aria-hidden="true" size={13} />
      {invite.workspace
        ? `${invite.workspace.name} · ${invite.access_level ? accessLevelLabels[invite.access_level] : ''}`
        : 'No workspace'}
    </span>
  );
}

function Expiry({ invite }: { invite: SignupInvite }) {
  return (
    <span className="flex items-center gap-1.5">
      <CalendarClock aria-hidden="true" size={13} />
      {invite.expires_at ? `Until ${dayDate(invite.expires_at)}` : 'No expiry'}
    </span>
  );
}

function StatusChip({ invite }: { invite: SignupInvite }) {
  const look = inviteStatusLooks[invite.status];

  return <Chip tone={look.tone}>{look.label}</Chip>;
}

function EmailRow({ invite }: { invite: SignupInvite }) {
  const active = invite.status === 'active';

  return (
    <li className="flex flex-wrap items-center gap-x-4 gap-y-2 rounded-2xl px-3 py-3.5 transition-colors hover:bg-subtle/70">
      <span
        className={cn(
          'flex size-11 shrink-0 items-center justify-center rounded-2xl',
          active ? 'bg-lime text-forest' : 'bg-canvas text-muted',
        )}
      >
        <Mail aria-hidden="true" size={19} />
      </span>
      <span className="flex min-w-0 flex-1 basis-56 flex-col gap-1">
        <span className="truncate text-[15px] font-bold text-ink">{invite.email}</span>
        <span className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] text-muted">
          <Placement invite={invite} />
          <Expiry invite={invite} />
        </span>
      </span>
      <span className="flex w-full items-center gap-3 pl-15 sm:w-auto sm:pl-0">
        <span className="hidden w-32 text-right text-[13px] text-muted md:block">
          {invite.sent_at ? `Sent ${dayDate(invite.sent_at)}` : null}
        </span>
        <StatusChip invite={invite} />
        <span className="ml-auto flex justify-end sm:w-[150px]">
          {active ? <InviteRowActions id={invite.id} resendable /> : null}
        </span>
      </span>
    </li>
  );
}

function CodeRow({ invite }: { invite: SignupInvite }) {
  const active = invite.status === 'active';
  const used = Math.min(invite.uses / invite.max_uses, 1);

  return (
    <li className="flex flex-wrap items-center gap-x-4 gap-y-2 rounded-2xl px-3 py-3.5 transition-colors hover:bg-subtle/70">
      <span
        className={cn(
          'flex size-11 shrink-0 items-center justify-center rounded-2xl',
          active ? 'bg-forest text-lime' : 'bg-canvas text-muted',
        )}
      >
        <Ticket aria-hidden="true" size={19} />
      </span>
      <span className="flex min-w-0 flex-1 basis-56 flex-col gap-1">
        <span className="flex items-center gap-1">
          <span className="font-mono text-[16px] font-bold tracking-[0.08em] text-ink">
            {formatCode(invite.code)}
          </span>
          {active ? <CopyButton text={formatCode(invite.code)} label="Copy code" compact /> : null}
        </span>
        <span className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] text-muted">
          <Placement invite={invite} />
          <Expiry invite={invite} />
        </span>
      </span>
      <span className="flex w-full items-center gap-3 pl-15 sm:w-auto sm:pl-0">
        <span className="flex w-40 flex-col gap-1.5">
          <span className="text-[13px] font-semibold text-ink-soft">
            {invite.uses} of {invite.max_uses} used
          </span>
          <span className="h-1.5 overflow-hidden rounded-full bg-canvas">
            <span
              className={cn(
                'block h-full rounded-full',
                used >= 1 ? 'bg-info-ink' : 'bg-forest-soft',
              )}
              style={{ width: `${Math.max(used * 100, invite.uses ? 4 : 0)}%` }}
            />
          </span>
        </span>
        <StatusChip invite={invite} />
        <span className="ml-auto flex justify-end sm:w-[150px]">
          {active ? <InviteRowActions id={invite.id} resendable={false} /> : null}
        </span>
      </span>
    </li>
  );
}

function Empty({ kind, filtered }: { kind: InviteKind; filtered: boolean }) {
  return (
    <div className="flex flex-col items-center gap-3 px-3 py-12 text-center">
      <span className="flex size-14 items-center justify-center rounded-2xl bg-subtle text-forest">
        {kind === 'email' ? (
          <MailPlus aria-hidden="true" size={24} />
        ) : (
          <TicketPlus aria-hidden="true" size={24} />
        )}
      </span>
      <p className="m-0 text-sm text-muted">
        {filtered
          ? 'No invites match these filters.'
          : kind === 'email'
            ? 'No email invites yet.'
            : 'No codes yet.'}
      </p>
      {filtered ? null : (
        <Link href={routes.newInvites(kind)} className={buttonClasses('soft', 'h-11')}>
          {kind === 'email' ? 'Invite by email' : 'Generate codes'}
        </Link>
      )}
    </div>
  );
}
