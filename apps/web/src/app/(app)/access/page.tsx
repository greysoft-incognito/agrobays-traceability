import type { AccessLevel, AccessLogEntry, Member } from '@agrobays/api-client';
import { Button, Card, Chip, PageHeader, cn } from '@agrobays/ui/web';
import {
  Ban,
  Building2,
  Eye,
  FileCheck2,
  Globe,
  ShieldCheck,
  Sprout,
  UserPlus,
  type LucideIcon,
} from 'lucide-react';
import type { Metadata } from 'next';
import { Suspense } from 'react';
import { Pagination } from '@/components/common/Pagination';
import { SectionHeading } from '@/components/common/SectionHeading';
import { Block, PageHeaderSkeleton, PanelSkeleton } from '@/components/common/Skeletons';
import { api, guard } from '@/lib/api';
import { dayTime } from '@/lib/format';
import { accessLevelLabels } from '@/lib/labels';

export const metadata: Metadata = { title: 'Access and workspace' };

const levels: { level: AccessLevel; scope: string; icon: LucideIcon; tone: string }[] = [
  { level: 'producer', scope: 'Only the records they submitted', icon: Sprout, tone: 'bg-success-bg text-success-ink' },
  { level: 'client_admin', scope: 'Everything inside this workspace', icon: Building2, tone: 'bg-info-bg text-info-ink' },
  { level: 'buyer_auditor', scope: 'Location and commodity data; producers as pseudonyms', icon: Eye, tone: 'bg-warning-bg text-warning-ink' },
  { level: 'operator', scope: 'All workspaces, every access logged', icon: ShieldCheck, tone: 'bg-lime text-forest' },
];

const memberStatus: Record<Member['status'], { label: string; tone: 'success' | 'warning' | 'neutral' }> = {
  active: { label: 'Active', tone: 'success' },
  offline: { label: 'Offline', tone: 'warning' },
  invited: { label: 'Invited', tone: 'neutral' },
};

const avatarTones: Record<AccessLevel, string> = {
  client_admin: 'bg-forest-soft text-white',
  producer: 'bg-success-bg text-success-ink',
  buyer_auditor: 'bg-danger-bg text-danger-ink',
  operator: 'bg-forest text-lime',
};

function logLook(entry: AccessLogEntry): { icon: LucideIcon; tone: string } {
  if (entry.decision === 'denied') {
    return { icon: Ban, tone: 'bg-danger-bg text-danger-ink' };
  }

  switch (entry.channel) {
    case 'public':
      return { icon: Globe, tone: 'bg-canvas text-ink-soft' };
    case 'buyer':
      return { icon: Eye, tone: 'bg-warning-bg text-warning-ink' };
    default:
      return { icon: FileCheck2, tone: 'bg-success-bg text-success-ink' };
  }
}

export default function AccessPage({ searchParams }: PageProps<'/access'>) {
  return (
    <Suspense fallback={<AccessSkeleton />}>
      <Access searchParams={searchParams} />
    </Suspense>
  );
}

async function Access({ searchParams }: Pick<PageProps<'/access'>, 'searchParams'>) {
  const query = await searchParams;
  const membersPage = Math.max(Number(query.members) || 1, 1);
  const client = await api();
  const [members, log] = await Promise.all([
    guard(client.workspace.members({ page: membersPage, per_page: 25 })),
    guard(client.workspace.accessLog({ per_page: 20 })),
  ]);

  return (
    <>
      <PageHeader
        eyebrow="Multi-tenant workspace · access and privacy layer"
        title="Access and workspace"
        actions={
          <Button icon={<UserPlus size={18} />} disabled title="Invitations arrive with the API's member endpoints">
            Invite member
          </Button>
        }
      />

      <section aria-label="Access levels" className="grid grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-5">
        {levels.map(({ level, scope, icon: Icon, tone }) => {
          const dark = level === 'operator';

          return (
            <Card key={level} tone={dark ? 'forest' : 'surface'} as="article" className="flex flex-col gap-3 p-[22px]">
              <span aria-hidden="true" className={cn('flex size-11 items-center justify-center rounded-[14px]', tone)}>
                <Icon size={20} />
              </span>
              <h2 className="m-0 text-base font-extrabold">{accessLevelLabels[level]}</h2>
              <p className={cn('m-0 text-[13px] leading-normal', dark ? 'text-[#C9D6CE]' : 'text-muted')}>{scope}</p>
            </Card>
          );
        })}
      </section>

      <div className="flex flex-wrap gap-5">
        <Card aria-labelledby="members-h" className="flex flex-[3_1_560px] flex-col gap-0.5 overflow-x-auto p-5">
          <h2 id="members-h" className="m-0 mx-3.5 mt-1 mb-3 text-lg font-bold">
            Members · {members.meta.total}
          </h2>
          <ul className="m-0 flex min-w-[520px] list-none flex-col gap-0.5 p-0">
            {members.data.map((member) => {
              const status = memberStatus[member.status];

              return (
                <li
                  key={member.id}
                  className="grid grid-cols-[44px_minmax(0,2fr)_minmax(0,1.3fr)_minmax(0,1.3fr)_auto] items-center gap-4 rounded-2xl px-3.5 py-3 hover:bg-subtle"
                >
                  <span
                    aria-hidden="true"
                    className={cn(
                      'flex size-11 items-center justify-center rounded-[14px] text-sm font-extrabold',
                      avatarTones[member.access_level],
                    )}
                  >
                    {member.initials}
                  </span>
                  <div className="flex min-w-0 flex-col gap-0.5">
                    <span className="truncate text-[15px] font-bold">{member.name}</span>
                    <span className="text-xs text-muted">{member.devices_label}</span>
                  </div>
                  <span className="text-[13px]">{accessLevelLabels[member.access_level]}</span>
                  <span className="text-[13px] text-muted">{member.role_label}</span>
                  <Chip tone={status.tone}>{status.label}</Chip>
                </li>
              );
            })}
          </ul>
          <Pagination meta={members.meta} href={(page) => `/access?members=${page}`} noun="members" />
        </Card>

        <Card aria-labelledby="log-h" className="flex flex-[2_1_380px] flex-col gap-1 p-5">
          <div className="mx-3.5 mt-1 mb-2">
            <SectionHeading id="log-h" aside={<Chip>Append-only</Chip>}>
              Access log
            </SectionHeading>
          </div>
          <ol className="m-0 flex list-none flex-col p-0">
            {log.data.map((entry) => {
              const { icon: Icon, tone } = logLook(entry);

              return (
                <li key={entry.id} className="flex items-center gap-3.5 rounded-2xl px-3.5 py-3">
                  <span aria-hidden="true" className={cn('flex size-10 shrink-0 items-center justify-center rounded-xl', tone)}>
                    <Icon size={18} />
                  </span>
                  <div className="flex min-w-0 flex-col gap-0.5">
                    <span className="text-sm font-semibold">{entry.summary}</span>
                    <span className={cn('text-[13px]', entry.decision === 'denied' ? 'font-semibold text-danger-ink' : 'text-muted')}>
                      {dayTime(entry.occurred_at)} · {entry.context_label}
                    </span>
                  </div>
                </li>
              );
            })}
          </ol>
        </Card>
      </div>
    </>
  );
}

function AccessSkeleton() {
  return (
    <>
      <PageHeaderSkeleton />
      <div className="grid grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-5">
        {[0, 1, 2, 3].map((key) => (
          <Block key={key} className="h-[150px] rounded-card" />
        ))}
      </div>
      <div className="flex flex-wrap gap-5">
        <PanelSkeleton className="flex-[3_1_560px]" />
        <PanelSkeleton className="flex-[2_1_380px]" />
      </div>
    </>
  );
}
