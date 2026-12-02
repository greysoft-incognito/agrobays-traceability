import { Card, Chip } from '@agrobays/ui/web';
import { ArrowLeft, Globe, Layers } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { EnableProfileForm } from '@/components/admin/EnableProfileForm';
import { WorkspaceSettingsForm } from '@/components/admin/WorkspaceSettingsForm';
import { CommodityIcon } from '@/components/admin/CommodityIcon';
import { PageHeaderSkeleton, PanelSkeleton } from '@/components/common/Skeletons';
import { FormAlert } from '@/components/forms/Field';
import { AccessPolicy } from '@/lib/access';
import { api, currentUser, guard } from '@/lib/api';
import { dayDate } from '@/lib/format';
import { routes } from '@/lib/routes';

export const metadata: Metadata = { title: 'Workspace' };

export default function WorkspacePage({
  params,
  searchParams,
}: PageProps<'/admin/workspaces/[id]'>) {
  return (
    <Suspense
      fallback={
        <>
          <PageHeaderSkeleton />
          <PanelSkeleton className="min-h-[560px]" />
        </>
      }
    >
      <WorkspaceDetail params={params} searchParams={searchParams} />
    </Suspense>
  );
}

async function WorkspaceDetail({
  params,
  searchParams,
}: Pick<PageProps<'/admin/workspaces/[id]'>, 'params' | 'searchParams'>) {
  if (!AccessPolicy.for(await currentUser()).canManageWorkspaces) {
    notFound();
  }

  const { id } = await params;
  const { created } = await searchParams;
  const client = await api();
  const [workspace, profiles] = await Promise.all([
    guard(client.workspaces.find(id)),
    guard(client.profiles.list({ per_page: 50 })),
  ]);
  const enabled = profiles.data.filter((profile) =>
    workspace.enabled_profiles.includes(profile.slug),
  );
  const available = profiles.data.filter(
    (profile) => !workspace.enabled_profiles.includes(profile.slug),
  );
  const suspended = workspace.status === 'suspended';

  return (
    <>
      <header className="flex flex-col gap-4">
        <Link
          href={routes.workspaces()}
          className="flex w-fit items-center gap-1.5 text-sm font-semibold text-muted hover:text-ink"
        >
          <ArrowLeft aria-hidden="true" size={16} />
          Workspaces
        </Link>
        <div className="flex flex-wrap items-center gap-4">
          <span className="flex size-14 items-center justify-center rounded-2xl bg-lime text-forest">
            <CommodityIcon commodity={workspace.commodity} size={26} />
          </span>
          <div className="flex min-w-0 flex-col gap-1">
            <h1 className="m-0 text-[34px] leading-tight font-extrabold tracking-[-0.02em]">
              {workspace.name}
            </h1>
            <span className="flex flex-wrap items-center gap-2 text-sm text-muted">
              <span className="font-mono">{workspace.slug}</span>
              {workspace.created_at ? <span>· since {dayDate(workspace.created_at)}</span> : null}
              <Chip tone={suspended ? 'warning' : 'success'}>
                {suspended ? 'Suspended' : 'Active'}
              </Chip>
              {workspace.public_lookup ? (
                <Chip tone="info" icon={<Globe aria-hidden="true" size={12} />}>
                  Public lookup
                </Chip>
              ) : null}
            </span>
          </div>
        </div>
      </header>

      {created ? (
        <FormAlert tone="success">
          Workspace created. The first admin can sign in and invite the rest of the team.
        </FormAlert>
      ) : null}

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        <Card className="p-5 sm:p-7">
          <WorkspaceSettingsForm workspace={workspace} profiles={profiles.data} />
        </Card>

        <Card className="flex flex-col gap-5 p-5 sm:p-6">
          <h2 className="m-0 text-base font-extrabold">Destination profiles</h2>
          <ul className="m-0 flex list-none flex-col gap-1 p-0">
            {enabled.map((profile) => (
              <li key={profile.slug} className="flex items-center gap-3 rounded-2xl py-1.5">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-success-bg text-success-ink">
                  <Layers aria-hidden="true" size={18} />
                </span>
                <span className="min-w-0 flex-1 truncate text-sm font-bold">{profile.name}</span>
                {profile.slug === workspace.active_profile ? (
                  <Chip tone="lime">Default</Chip>
                ) : null}
              </li>
            ))}
          </ul>
          <EnableProfileForm workspaceId={workspace.id} available={available} />
        </Card>
      </div>
    </>
  );
}
