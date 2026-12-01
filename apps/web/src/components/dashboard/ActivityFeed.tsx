import type { TraceEvent } from '@agrobays/api-client';
import { Card, Timeline } from '@agrobays/ui/web';
import Link from 'next/link';
import { SectionHeading } from '@/components/common/SectionHeading';
import { dayTime } from '@/lib/format';
import { routes } from '@/lib/routes';

export function ActivityFeed({ events }: { events: TraceEvent[] }) {
  return (
    <Card aria-labelledby="act-h" className="flex flex-[1_1_420px] flex-col gap-4 p-7">
      <SectionHeading id="act-h">Recent activity</SectionHeading>
      <Timeline
        items={events.map((event) => ({
          id: event.id,
          title: event.summary,
          highlight: event.in_progress,
          meta: event.batch_code ? (
            <Link href={routes.genealogy(event.batch_code)} className="font-mono text-xs hover:text-forest-soft">
              {event.batch_code}
            </Link>
          ) : null,
          aside: dayTime(event.occurred_at),
        }))}
      />
    </Card>
  );
}
