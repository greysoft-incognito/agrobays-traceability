import { Card, PageHeader } from '@agrobays/ui/web';
import { CalendarClock, Smartphone } from 'lucide-react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { Pagination } from '@/components/common/Pagination';
import { PageHeaderSkeleton, PanelSkeleton } from '@/components/common/Skeletons';
import { UsageRow } from '@/components/usage/UsageRow';
import { AccessPolicy } from '@/lib/access';
import { api, currentUser, guard } from '@/lib/api';
import { money, monthName } from '@/lib/format';
import { routes } from '@/lib/routes';

export const metadata: Metadata = { title: 'Usage and billing' };

export default function UsagePage({ searchParams }: PageProps<'/usage'>) {
  return (
    <Suspense
      fallback={
        <>
          <PageHeaderSkeleton />
          <PanelSkeleton className="min-h-[420px]" />
        </>
      }
    >
      <Usage searchParams={searchParams} />
    </Suspense>
  );
}

async function Usage({ searchParams }: Pick<PageProps<'/usage'>, 'searchParams'>) {
  if (!AccessPolicy.for(await currentUser()).canSeeUsage) {
    notFound();
  }

  const page = Math.max(Number((await searchParams).page) || 1, 1);
  const usage = await guard((await api()).usage.history({ page, per_page: 12 }));
  const { current } = usage;
  const devices = Number(current.active_devices);

  return (
    <>
      <PageHeader eyebrow="Billed per active field device per month" title="Usage and billing" />

      <div className="grid items-stretch gap-6 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
        <Card tone="forest" className="relative flex flex-col gap-6 overflow-hidden p-6 sm:p-8">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-32 -right-32 size-[360px] rounded-full bg-[radial-gradient(circle,rgba(196,235,107,.18),transparent_65%)]"
          />
          <span className="relative flex items-center gap-2 text-sm font-semibold text-sage">
            <CalendarClock aria-hidden="true" size={16} className="text-lime" />
            {monthName(current.month)} · in progress
          </span>
          <div className="relative flex flex-wrap items-end gap-x-10 gap-y-4">
            <div className="flex flex-col gap-1">
              <span className="text-[56px] leading-none font-extrabold tracking-[-0.03em]">
                {devices}
              </span>
              <span className="text-sm text-sage">
                active field {devices === 1 ? 'device' : 'devices'} so far
              </span>
            </div>
            <div className="flex flex-col gap-1">
              <span className="text-[28px] leading-none font-extrabold text-lime">
                {current.amount !== null ? money(current.amount, current.currency) : 'Not priced'}
              </span>
              <span className="text-sm text-sage">
                {current.rate !== null
                  ? `at ${money(current.rate, current.currency)} per device`
                  : 'No device price is set yet'}
              </span>
            </div>
          </div>
        </Card>

        <Card className="flex flex-col gap-4 p-6">
          <h2 className="m-0 text-base font-extrabold">How it is counted</h2>
          <div className="flex gap-3.5">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-lime text-forest">
              <Smartphone aria-hidden="true" size={18} />
            </span>
            <p className="m-0 text-[13px] leading-relaxed text-muted">
              A device counts once in a month when it syncs at least once. Shared phones count once,
              however many people use them.
            </p>
          </div>
          <p className="m-0 text-[13px] leading-relaxed text-muted">
            The month closes on its last day and its charge stops changing. The month in progress
            grows as new devices sync.
          </p>
        </Card>
      </div>

      <Card className="flex flex-col gap-1 p-3 sm:p-4">
        <h2 className="m-0 px-3 pt-2 pb-1 text-base font-extrabold">Past months</h2>
        {usage.data.length ? (
          <ul className="m-0 flex list-none flex-col p-0">
            {usage.data.map((month) => (
              <UsageRow key={month.month} usage={month} title={monthName(month.month)} />
            ))}
          </ul>
        ) : (
          <p className="m-0 px-3 py-8 text-center text-sm text-muted">No closed months yet.</p>
        )}
        <Pagination meta={usage.meta} noun="months" href={(next) => routes.usage(next)} />
      </Card>
    </>
  );
}
