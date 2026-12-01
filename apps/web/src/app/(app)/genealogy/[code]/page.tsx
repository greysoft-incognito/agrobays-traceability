import type { GenealogyView } from '@agrobays/api-client';
import { Card, Chip, KeyValueList, SegmentedLinks, Timeline, buttonClasses } from '@agrobays/ui/web';
import { Egg, Info, ShieldCheck } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';
import { SectionHeading } from '@/components/common/SectionHeading';
import { Block, PageHeaderSkeleton, PanelSkeleton } from '@/components/common/Skeletons';
import { GenealogyGraph } from '@/components/genealogy/GenealogyGraph';
import { AccessPolicy } from '@/lib/access';
import { api, currentUser, guard } from '@/lib/api';
import { dayDateTime, time } from '@/lib/format';
import { routes } from '@/lib/routes';

export async function generateMetadata({ params }: PageProps<'/genealogy/[code]'>): Promise<Metadata> {
  const { code } = await params;

  return { title: `Genealogy of ${decodeURIComponent(code)}` };
}

export default function GenealogyPage(props: PageProps<'/genealogy/[code]'>) {
  return (
    <Suspense fallback={<GenealogySkeleton />}>
      <BatchGenealogy {...props} />
    </Suspense>
  );
}

async function BatchGenealogy({ params, searchParams }: PageProps<'/genealogy/[code]'>) {
  const code = decodeURIComponent((await params).code).toUpperCase();
  const requested: GenealogyView = (await searchParams).view === 'buyer' ? 'buyer' : 'full';
  const client = await api();
  const user = await currentUser();
  const canSwitch = AccessPolicy.for(user).canSwitchGenealogyView;

  const view: GenealogyView = canSwitch ? requested : 'buyer';
  const [genealogy, events] = await Promise.all([
    guard(client.batches.genealogy(code, view)),
    guard(client.batches.events(code, { per_page: 20 })),
  ]);

  return (
    <>
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex min-w-0 flex-col gap-2">
          <Link href="/genealogy" className="text-sm text-muted no-underline hover:text-ink">
            Batch genealogy / Crates
          </Link>
          <div className="flex flex-wrap items-center gap-3.5">
            <h1 className="m-0 text-[34px] leading-tight font-extrabold tracking-[-0.02em]">
              {genealogy.root_label} <span className="font-mono text-[30px]">{genealogy.root}</span>
            </h1>
            <Chip tone="success" icon={<ShieldCheck aria-hidden="true" size={14} />}>
              Traced to {genealogy.traced_origins} {genealogy.traced_origins === 1 ? 'farm' : 'farms'}
            </Chip>
          </div>
        </div>
        {canSwitch ? (
          <SegmentedLinks
            label="View as"
            link={Link}
            active={genealogy.view}
            segments={[
              { key: 'full', label: 'Client admin', href: routes.genealogy(code) },
              { key: 'buyer', label: 'Buyer or auditor', href: routes.genealogy(code, 'buyer') },
            ]}
          />
        ) : null}
      </header>

      <GenealogyGraph genealogy={genealogy} />

      <div className="flex flex-wrap gap-5">
        <Card aria-labelledby="detail-h" className="flex flex-[1_1_380px] flex-col gap-2 p-7">
          <div className="mb-2 flex items-center gap-3">
            <span className="flex size-11 items-center justify-center rounded-[14px] bg-lime text-forest">
              <Egg aria-hidden="true" size={20} />
            </span>
            <div className="flex flex-col">
              <h2 id="detail-h" className="m-0 text-lg font-bold">
                {genealogy.root_label} <span className="font-mono">{genealogy.root}</span>
              </h2>
              <span className="text-[13px] text-muted">{genealogy.detail.commodity_label}</span>
            </div>
          </div>
          <KeyValueList
            rows={[
              { label: 'Origin', value: genealogy.detail.origin },
              { label: 'Location', value: genealogy.detail.location },
              { label: 'Producer', value: genealogy.detail.producer },
              ...(genealogy.detail.inspector
                ? [{ label: 'Hygiene inspector', value: genealogy.detail.inspector }]
                : []),
              { label: 'Share from origin', value: genealogy.detail.share },
            ]}
          />
          <div className="mt-2 flex flex-wrap gap-3">
            <Link href={routes.validation(genealogy.root)} className={buttonClasses('primary')}>
              Check against a profile
            </Link>
            <Link href={routes.documents()} className={buttonClasses('soft')}>
              Generate certificate
            </Link>
          </div>
        </Card>

        <Card aria-labelledby="events-h" className="flex flex-[1_1_380px] flex-col gap-4 p-7">
          <SectionHeading id="events-h" aside={<Chip>Append-only</Chip>}>
            Event history
          </SectionHeading>
          <Timeline
            items={events.data.map((event) => ({
              id: event.id,
              title: event.summary,
              highlight: event.in_progress,
              meta:
                dayDateTime(event.occurred_at) +
                (event.recorded_offline && event.synced_at ? ` · synced ${time(event.synced_at)}` : ''),
            }))}
          />
          <p className="m-0 flex items-start gap-2.5 rounded-[14px] bg-canvas p-3.5 text-[13px] text-ink-soft">
            <Info aria-hidden="true" size={16} className="mt-px shrink-0 text-forest-soft" />
            {genealogy.privacy_note}
          </p>
        </Card>
      </div>
    </>
  );
}

function GenealogySkeleton() {
  return (
    <>
      <PageHeaderSkeleton />
      <Block className="h-[360px] rounded-card" />
      <div className="flex flex-wrap gap-5">
        <PanelSkeleton className="flex-[1_1_380px]" />
        <PanelSkeleton className="flex-[1_1_380px]" />
      </div>
    </>
  );
}
