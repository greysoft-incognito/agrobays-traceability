import { PageHeader, buttonClasses } from '@agrobays/ui/web';
import { ShieldCheck } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { connection } from 'next/server';
import { Suspense } from 'react';
import { PageHeaderSkeleton, PanelSkeleton, Block } from '@/components/common/Skeletons';
import { ActivityFeed } from '@/components/dashboard/ActivityFeed';
import { AttentionList } from '@/components/dashboard/AttentionList';
import { CycleProgress } from '@/components/dashboard/CycleProgress';
import { StatCards } from '@/components/dashboard/StatCards';
import { AccessPolicy } from '@/lib/access';
import { api, currentUser, guard } from '@/lib/api';
import { greeting, weekRange } from '@/lib/format';
import { routes } from '@/lib/routes';

export const metadata: Metadata = { title: 'Command center' };

export default function CommandCenterPage() {
  return (
    <Suspense fallback={<CommandCenterSkeleton />}>
      <CommandCenter />
    </Suspense>
  );
}

async function CommandCenter() {
  const client = await api();
  const [user, summary] = await Promise.all([currentUser(), guard(client.dashboard.summary())]);

  await connection();

  return (
    <>
      <PageHeader
        eyebrow={`${greeting()}, ${user.name} · week of ${weekRange(summary.week.start, summary.week.end)}`}
        title="Command center"
        actions={
          AccessPolicy.for(user).canValidate ? (
            <Link href={routes.validation()} className={buttonClasses('primary')}>
              <ShieldCheck aria-hidden="true" size={18} className="text-lime" />
              Run validation
            </Link>
          ) : null
        }
      />
      <StatCards stats={summary.stats} />
      <CycleProgress cycle={summary.cycle} />
      <div className="flex flex-wrap gap-5">
        <AttentionList items={summary.attention} />
        <ActivityFeed events={summary.activity} />
      </div>
    </>
  );
}

function CommandCenterSkeleton() {
  return (
    <>
      <PageHeaderSkeleton />
      <div className="grid grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-5">
        {[0, 1, 2, 3].map((key) => (
          <Block key={key} className="h-[156px] rounded-card" />
        ))}
      </div>
      <PanelSkeleton />
      <div className="flex flex-wrap gap-5">
        <PanelSkeleton className="flex-[1_1_420px]" />
        <PanelSkeleton className="flex-[1_1_420px]" />
      </div>
    </>
  );
}
