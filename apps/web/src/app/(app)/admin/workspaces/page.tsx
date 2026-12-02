import type { Profile, Workspace } from '@agrobays/api-client';
import { Card, Chip, PageHeader, SegmentedLinks, buttonClasses } from '@agrobays/ui/web';
import { ChevronRight, Globe, Plus, ReceiptText, Search } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { CommodityIcon } from '@/components/admin/CommodityIcon';
import { Pagination } from '@/components/common/Pagination';
import { PageHeaderSkeleton, PanelSkeleton } from '@/components/common/Skeletons';
import { AccessPolicy } from '@/lib/access';
import { api, currentUser, guard } from '@/lib/api';
import { dayDate } from '@/lib/format';
import { routes } from '@/lib/routes';

export const metadata: Metadata = { title: 'Workspaces' };

const statusFilters = ['all', 'active', 'suspended'] as const;

type StatusFilter = (typeof statusFilters)[number];

export default function WorkspacesPage({ searchParams }: PageProps<'/admin/workspaces'>) {
  return (
    <Suspense
      fallback={
        <>
          <PageHeaderSkeleton />
          <PanelSkeleton className="min-h-[480px]" />
        </>
      }
    >
      <Workspaces searchParams={searchParams} />
    </Suspense>
  );
}

async function Workspaces({ searchParams }: Pick<PageProps<'/admin/workspaces'>, 'searchParams'>) {
  if (!AccessPolicy.for(await currentUser()).canManageWorkspaces) {
    notFound();
  }

  const query = await searchParams;
  const search = typeof query.search === 'string' ? query.search.trim() : '';
  const status: StatusFilter =
    statusFilters.find((candidate) => candidate === query.status) ?? 'all';
  const page = Math.max(Number(query.page) || 1, 1);
  const client = await api();
  const [workspaces, profiles] = await Promise.all([
    guard(
      client.workspaces.list({
        search: search || undefined,
        status: status === 'all' ? undefined : status,
        page,
        per_page: 20,
      }),
    ),
    guard(client.profiles.list({ per_page: 50 })),
  ]);
  const profileNames = new Map(
    profiles.data.map((profile: Profile) => [profile.slug, profile.name]),
  );
  const filter = { search: search || undefined, status: status === 'all' ? undefined : status };

  return (
    <>
      <PageHeader
        eyebrow="Platform admin · client workspaces"
        title="Workspaces"
        actions={
          <div className="flex flex-wrap gap-3">
            <Link href={routes.platformUsage()} className={buttonClasses('soft')}>
              <ReceiptText aria-hidden="true" size={18} />
              Usage
            </Link>
            <Link href={routes.newWorkspace} className={buttonClasses('primary')}>
              <Plus aria-hidden="true" size={18} className="text-lime" />
              New workspace
            </Link>
          </div>
        }
      />

      <div className="flex flex-wrap items-center gap-3">
        <form
          action={routes.workspaces()}
          className="flex h-12 min-w-0 flex-1 basis-72 items-center gap-3 rounded-2xl bg-surface px-4 shadow-card"
        >
          <Search aria-hidden="true" size={18} className="text-muted" />
          {filter.status ? <input type="hidden" name="status" value={filter.status} /> : null}
          <input
            name="search"
            type="search"
            defaultValue={search}
            aria-label="Search workspaces"
            placeholder="Search by name or short name"
            className="h-full min-w-0 flex-1 border-0 bg-transparent text-[15px] font-medium text-ink outline-none placeholder:text-label"
          />
        </form>
        <SegmentedLinks
          label="Status"
          link={Link}
          active={status}
          segments={statusFilters.map((key) => ({
            key,
            label: key === 'all' ? 'All' : key === 'active' ? 'Active' : 'Suspended',
            href: routes.workspaces({ ...filter, status: key === 'all' ? undefined : key }),
          }))}
        />
      </div>

      <Card className="flex flex-col gap-2 p-3 sm:p-4">
        {workspaces.data.length ? (
          <ul className="m-0 flex list-none flex-col p-0">
            {workspaces.data.map((workspace) => (
              <WorkspaceRow key={workspace.id} workspace={workspace} profileNames={profileNames} />
            ))}
          </ul>
        ) : (
          <p className="m-0 px-3 py-10 text-center text-sm text-muted">
            {search ? `No workspace matches “${search}”.` : 'No workspaces yet.'}
          </p>
        )}
        <Pagination
          meta={workspaces.meta}
          noun="workspaces"
          href={(next) => routes.workspaces({ ...filter, page: next })}
        />
      </Card>
    </>
  );
}

function WorkspaceRow({
  workspace,
  profileNames,
}: {
  workspace: Workspace;
  profileNames: Map<string, string>;
}) {
  const suspended = workspace.status === 'suspended';

  return (
    <li>
      <Link
        href={routes.workspace(workspace.id)}
        className="flex items-center gap-4 rounded-2xl px-3 py-3.5 transition-colors hover:bg-subtle"
      >
        <span
          className={
            suspended
              ? 'flex size-12 shrink-0 items-center justify-center rounded-2xl bg-canvas text-muted'
              : 'flex size-12 shrink-0 items-center justify-center rounded-2xl bg-lime text-forest'
          }
        >
          <CommodityIcon commodity={workspace.commodity} size={22} />
        </span>
        <span className="flex min-w-0 flex-1 flex-col gap-1">
          <span className="truncate text-[15px] font-bold text-ink">{workspace.name}</span>
          <span className="flex flex-wrap items-center gap-x-2 text-[13px] text-muted">
            <span className="font-mono">{workspace.slug}</span>
            <span aria-hidden="true">·</span>
            <span>
              {workspace.enabled_profiles.map((slug) => profileNames.get(slug) ?? slug).join(', ')}
            </span>
          </span>
        </span>
        <span className="hidden items-center gap-2 sm:flex">
          {workspace.public_lookup ? (
            <Chip tone="info" icon={<Globe aria-hidden="true" size={12} />}>
              Public lookup
            </Chip>
          ) : null}
          <Chip tone={suspended ? 'warning' : 'success'}>{suspended ? 'Suspended' : 'Active'}</Chip>
        </span>
        <span className="hidden w-28 text-right text-[13px] text-muted md:block">
          {workspace.created_at ? dayDate(workspace.created_at) : null}
        </span>
        <ChevronRight aria-hidden="true" size={18} className="shrink-0 text-label" />
      </Link>
    </li>
  );
}
