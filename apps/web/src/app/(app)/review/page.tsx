import type { CapturedEvent } from '@agrobays/api-client';
import { Card, Chip, PageHeader, cn } from '@agrobays/ui/web';
import {
  ArrowLeft,
  ChevronRight,
  CircleCheck,
  Clock,
  Smartphone,
  TriangleAlert,
} from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { Pagination } from '@/components/common/Pagination';
import { Block, PageHeaderSkeleton, PanelSkeleton } from '@/components/common/Skeletons';
import { FormAlert } from '@/components/forms/Field';
import { CorrectionForm } from '@/components/review/CorrectionForm';
import { EventEvidence } from '@/components/review/EventEvidence';
import { AccessPolicy } from '@/lib/access';
import { api, currentUser, guard } from '@/lib/api';
import { dayTime } from '@/lib/format';
import { eventFlagLabels, eventTypeLabels } from '@/lib/labels';
import { PayloadEditor } from '@/lib/payload';
import { routes } from '@/lib/routes';

export const metadata: Metadata = { title: 'Flagged events' };

const notices: Record<string, { tone: 'success' | 'error'; text: string }> = {
  corrected: {
    tone: 'success',
    text: 'Correction recorded. The event passed the quantity checks.',
  },
  'still-flagged': {
    tone: 'error',
    text: 'Correction recorded, but the new values were flagged too. Check them below.',
  },
};

export default function ReviewPage({ searchParams }: PageProps<'/review'>) {
  return (
    <Suspense fallback={<ReviewSkeleton />}>
      <Review searchParams={searchParams} />
    </Suspense>
  );
}

async function Review({ searchParams }: Pick<PageProps<'/review'>, 'searchParams'>) {
  if (!AccessPolicy.for(await currentUser()).canValidate) {
    notFound();
  }

  const query = await searchParams;
  const page = Math.max(Number(query.page) || 1, 1);
  const chosen = typeof query.event === 'string' ? query.event : null;
  const notice = typeof query.notice === 'string' ? notices[query.notice] : undefined;
  const client = await api();
  const flagged = await guard(
    client.events.list({ status: 'flagged', current: true, page, per_page: 20 }),
  );
  const selected = chosen ? await guard(client.events.find(chosen)) : (flagged.data[0] ?? null);

  return (
    <>
      <PageHeader
        eyebrow="Quantity checks · a correction is a new event and the original stays on record"
        title="Flagged events"
      />

      {notice ? <FormAlert tone={notice.tone}>{notice.text}</FormAlert> : null}

      {flagged.meta.total === 0 && !chosen ? (
        <Card className="flex flex-col items-center gap-3 px-6 py-16 text-center">
          <span className="flex size-14 items-center justify-center rounded-[18px] bg-success-bg text-success-ink">
            <CircleCheck aria-hidden="true" size={26} />
          </span>
          <h2 className="m-0 text-xl font-extrabold">Nothing to review</h2>
          <p className="m-0 max-w-md text-sm text-muted">
            Every event passed the quantity checks. Events that take more than a batch holds, or
            that disagree with what was collected, show up here.
          </p>
        </Card>
      ) : (
        <div className="grid items-start gap-6 lg:grid-cols-[360px_minmax(0,1fr)]">
          <Card
            as="nav"
            aria-label="Flagged events"
            className={cn('flex flex-col gap-1 p-3', chosen && 'hidden lg:flex')}
          >
            <p className="m-0 px-3 pt-2 pb-1 text-sm font-bold">{flagged.meta.total} to review</p>
            {flagged.data.map((event) => (
              <EventLink key={event.id} event={event} active={event.id === selected?.id} />
            ))}
            <Pagination
              meta={flagged.meta}
              href={(target) => `/review?page=${target}`}
              noun="events"
            />
          </Card>

          {selected ? (
            <EventDetail event={selected} />
          ) : (
            <Card className="p-7 text-sm text-muted">Choose an event to review it.</Card>
          )}
        </div>
      )}
    </>
  );
}

function EventLink({ event, active }: { event: CapturedEvent; active: boolean }) {
  return (
    <Link
      href={routes.review(event.id)}
      aria-current={active ? 'page' : undefined}
      className={cn(
        'flex items-center gap-3.5 rounded-2xl p-3 transition-colors',
        active ? 'lg:bg-forest lg:text-white' : 'hover:bg-subtle',
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          'flex size-11 shrink-0 items-center justify-center rounded-[14px]',
          active
            ? 'bg-warning-bg text-warning-ink lg:bg-lime lg:text-forest'
            : 'bg-warning-bg text-warning-ink',
        )}
      >
        <TriangleAlert size={20} />
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="truncate text-[15px] font-bold">{event.summary}</span>
        <span
          className={cn(
            'truncate text-[13px]',
            active ? 'text-muted lg:text-[#C9D6CE]' : 'text-muted',
          )}
        >
          {eventTypeLabels[PayloadEditor.correctedType(event)] ?? event.type} ·{' '}
          {dayTime(event.occurred_at)}
        </span>
      </span>
      <ChevronRight aria-hidden="true" size={18} className="shrink-0 text-label lg:hidden" />
    </Link>
  );
}

function EventDetail({ event }: { event: CapturedEvent }) {
  const current = !event.superseded_by;

  return (
    <Card aria-labelledby="event-h" className="flex flex-col gap-6 p-5 sm:p-7">
      <Link
        href={routes.review()}
        className="flex items-center gap-1.5 text-sm font-semibold text-muted lg:hidden"
      >
        <ArrowLeft aria-hidden="true" size={16} />
        All flagged events
      </Link>

      <header className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <Chip tone="warning">
            {eventTypeLabels[PayloadEditor.correctedType(event)] ?? event.type}
          </Chip>
          {event.type === 'entry.corrected' ? <Chip>Already corrected once</Chip> : null}
        </div>
        <h2 id="event-h" className="m-0 text-2xl font-extrabold tracking-[-0.01em]">
          {event.summary}
        </h2>
        <p className="m-0 flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px] text-muted">
          <span className="flex items-center gap-1.5">
            <Clock aria-hidden="true" size={14} />
            Happened {dayTime(event.occurred_at)}, synced {dayTime(event.recorded_at)}
          </span>
          {event.device_id ? (
            <span className="flex items-center gap-1.5">
              <Smartphone aria-hidden="true" size={14} />
              {event.device_id}
            </span>
          ) : null}
          {event.site_id ? <span className="font-mono">{event.site_id}</span> : null}
        </p>
      </header>

      <ul aria-label="What the checks found" className="m-0 flex list-none flex-col gap-2 p-0">
        {event.flags.map((flag, index) => (
          <li
            key={`${flag.flag}-${index}`}
            className="flex items-start gap-3 rounded-2xl bg-warning-bg px-4 py-3.5 text-warning-ink"
          >
            <TriangleAlert aria-hidden="true" size={18} className="mt-0.5 shrink-0" />
            <span className="flex flex-col gap-0.5">
              <span className="text-sm font-bold">{eventFlagLabels[flag.flag] ?? flag.flag}</span>
              <span className="text-[13px] leading-snug">{flag.detail}</span>
            </span>
          </li>
        ))}
      </ul>

      <Suspense fallback={null}>
        <EventEvidence eventId={event.id} />
      </Suspense>

      {!current ? (
        <FormAlert tone="success">This event was already replaced by a correction.</FormAlert>
      ) : event.payload ? (
        <>
          <div className="flex flex-col gap-1">
            <h3 className="m-0 text-lg font-bold">Correct the values</h3>
            <p className="m-0 text-sm text-muted">
              Change what was entered wrong. The genealogy is rebuilt from the corrected values.
            </p>
          </div>
          <CorrectionForm eventId={event.id} fields={PayloadEditor.forEvent(event).fields()} />
        </>
      ) : null}
    </Card>
  );
}

function ReviewSkeleton() {
  return (
    <>
      <PageHeaderSkeleton />
      <div className="grid items-start gap-6 lg:grid-cols-[360px_minmax(0,1fr)]">
        <div className="card flex flex-col gap-3 p-4">
          <Block className="h-16" />
          <Block className="h-16" />
          <Block className="h-16" />
        </div>
        <PanelSkeleton className="min-h-[520px]" />
      </div>
    </>
  );
}
