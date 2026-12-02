import { Card, PageHeader } from '@agrobays/ui/web';
import { ArrowLeft, CalendarDays } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { connection } from 'next/server';
import { Suspense } from 'react';
import { Pagination } from '@/components/common/Pagination';
import { PageHeaderSkeleton, PanelSkeleton } from '@/components/common/Skeletons';
import { UsageRow } from '@/components/usage/UsageRow';
import { AccessPolicy } from '@/lib/access';
import { api, currentUser, guard } from '@/lib/api';
import { monthName } from '@/lib/format';
import { routes } from '@/lib/routes';

export const metadata: Metadata = { title: 'Usage by workspace' };

function thisMonth(): string {
  return new Date().toISOString().slice(0, 7);
}

export default function PlatformUsagePage({ searchParams }: PageProps<'/admin/usage'>) {
  return (
    <Suspense
      fallback={
        <>
          <PageHeaderSkeleton />
          <PanelSkeleton className="min-h-[420px]" />
        </>
      }
    >
      <PlatformUsage searchParams={searchParams} />
    </Suspense>
  );
}

async function PlatformUsage({ searchParams }: Pick<PageProps<'/admin/usage'>, 'searchParams'>) {
  if (!AccessPolicy.for(await currentUser()).canManageWorkspaces) {
    notFound();
  }

  const query = await searchParams;

  await connection();

  const month =
    typeof query.month === 'string' && /^\d{4}-\d{2}$/.test(query.month)
      ? query.month
      : thisMonth();
  const page = Math.max(Number(query.page) || 1, 1);
  const usage = await guard((await api()).usage.month(month, { page, per_page: 25 }));

  return (
    <>
      <Link
        href={routes.workspaces()}
        className="-mb-4 flex w-fit items-center gap-1.5 text-sm font-semibold text-muted hover:text-ink"
      >
        <ArrowLeft aria-hidden="true" size={16} />
        Workspaces
      </Link>
      <PageHeader
        eyebrow="Platform admin · active field devices"
        title="Usage by workspace"
        actions={
          <form action={routes.platformUsage()} className="flex items-center gap-2">
            <label className="flex h-12 items-center gap-3 rounded-2xl bg-surface px-4 shadow-card">
              <CalendarDays aria-hidden="true" size={18} className="text-muted" />
              <span className="sr-only">Month</span>
              <input
                type="month"
                name="month"
                defaultValue={month}
                className="h-full border-0 bg-transparent text-[15px] font-semibold text-ink outline-none"
              />
            </label>
            <button
              type="submit"
              className="h-12 rounded-2xl bg-forest px-5 text-sm font-bold text-white"
            >
              Show
            </button>
          </form>
        }
      />

      <Card className="flex flex-col gap-1 p-3 sm:p-4">
        <h2 className="m-0 px-3 pt-2 pb-1 text-base font-extrabold">{monthName(`${month}-01`)}</h2>
        {usage.data.length ? (
          <ul className="m-0 flex list-none flex-col p-0">
            {usage.data.map((row) => (
              <UsageRow
                key={row.workspace?.id ?? row.month}
                usage={row}
                title={
                  row.workspace ? (
                    <Link href={routes.workspace(row.workspace.id)} className="hover:underline">
                      {row.workspace.name}
                    </Link>
                  ) : (
                    'Workspace'
                  )
                }
                detail={
                  row.workspace ? <span className="font-mono">{row.workspace.slug}</span> : null
                }
              />
            ))}
          </ul>
        ) : (
          <p className="m-0 px-3 py-8 text-center text-sm text-muted">
            No usage recorded for this month.
          </p>
        )}
        <Pagination
          meta={usage.meta}
          noun="workspaces"
          href={(next) => routes.platformUsage(month, next)}
        />
      </Card>
    </>
  );
}
