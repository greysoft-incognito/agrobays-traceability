import { Card, PageHeader, buttonClasses } from '@agrobays/ui/web';
import { ChevronRight, GitBranch, Search } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';
import { SectionHeading } from '@/components/common/SectionHeading';
import { PanelSkeleton } from '@/components/common/Skeletons';
import { api, guard } from '@/lib/api';
import { dayTime } from '@/lib/format';
import { routes } from '@/lib/routes';

export const metadata: Metadata = { title: 'Batch genealogy' };

const examples = ['AB-2291', 'AB-2360'];

export default function GenealogyIndexPage() {
  return (
    <>
      <PageHeader eyebrow="Forward and backward trace across every batch link" title="Batch genealogy" />
      <div className="flex flex-wrap gap-5">
        <Card className="flex flex-[1_1_420px] flex-col gap-5 p-7">
          <SectionHeading id="trace-h">Trace a batch or crate</SectionHeading>
          <form action="/search" className="flex flex-wrap gap-3">
            <label className="flex h-12 min-w-0 flex-[1_1_240px] items-center gap-2.5 rounded-[14px] bg-subtle px-4 text-muted focus-within:bg-surface focus-within:shadow-[0_0_0_3px_rgba(196,235,107,.6)]">
              <Search aria-hidden="true" size={18} />
              <span className="sr-only">Batch or crate code</span>
              <input
                name="q"
                required
                placeholder="AB-2291"
                className="h-full min-w-0 flex-1 border-0 bg-transparent font-mono text-[15px] font-semibold text-ink uppercase outline-none placeholder:text-label"
              />
            </label>
            <button type="submit" className={buttonClasses('primary')}>
              <GitBranch aria-hidden="true" size={18} className="text-lime" />
              Show genealogy
            </button>
          </form>
          <div className="flex flex-wrap items-center gap-2 text-[13px] text-muted">
            Try
            {examples.map((code) => (
              <Link key={code} href={routes.genealogy(code)} className="rounded-lg bg-canvas px-2.5 py-1 font-mono text-xs font-semibold text-ink hover:bg-line">
                {code}
              </Link>
            ))}
          </div>
        </Card>
        <Suspense fallback={<PanelSkeleton className="flex-[1_1_420px]" />}>
          <RecentBatches />
        </Suspense>
      </div>
    </>
  );
}

async function RecentBatches() {
  const summary = await guard((await api()).dashboard.summary());
  const seen = new Set<string>();
  const recent = summary.activity.filter((event) => {
    if (!event.batch_code || seen.has(event.batch_code)) {
      return false;
    }

    seen.add(event.batch_code);

    return true;
  });

  return (
    <Card aria-labelledby="recent-h" className="flex flex-[1_1_420px] flex-col gap-1 p-7">
      <div className="mb-2">
        <SectionHeading id="recent-h">Recently active batches</SectionHeading>
      </div>
      {recent.map((event) => (
        <Link
          key={event.id}
          href={routes.genealogy(event.batch_code!)}
          className="-mx-3 flex items-center gap-3.5 rounded-[14px] p-3 no-underline hover:bg-canvas"
        >
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-lime-soft text-forest-soft">
            <GitBranch aria-hidden="true" size={18} />
          </span>
          <div className="flex min-w-0 flex-1 flex-col gap-0.5">
            <span className="font-mono text-sm font-semibold">{event.batch_code}</span>
            <span className="text-[13px] text-muted">{event.summary}</span>
          </div>
          <span className="text-[13px] text-muted">{dayTime(event.occurred_at)}</span>
          <ChevronRight aria-hidden="true" size={18} className="text-muted" />
        </Link>
      ))}
    </Card>
  );
}
