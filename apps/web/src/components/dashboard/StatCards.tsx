import type { DashboardSummary } from '@agrobays/api-client';
import { Card, Chip, IconBubble } from '@agrobays/ui/web';
import { PackageCheck, RefreshCw, ShieldAlert, ShieldCheck } from 'lucide-react';

const value = 'text-[40px] leading-none font-extrabold tracking-[-0.02em]';

export function StatCards({ stats }: { stats: DashboardSummary['stats'] }) {
  const { collected, packed, ready, unsynced } = stats;
  const peak = Math.max(...collected.daily, 1);
  const readyShare = ready.of ? Math.round((ready.crates / ready.of) * 100) : 0;

  return (
    <section aria-label="This week" className="grid grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-5">
      <Card tone="forest" className="flex flex-col gap-3.5 p-[22px]">
        <div className="flex items-center justify-between gap-2">
          <span className="text-sm text-sage">Crates collected</span>
          <Chip className="bg-lime/15 text-lime">
            {collected.farms} {collected.farms === 1 ? 'farm' : 'farms'}
          </Chip>
        </div>
        <span className={`${value} text-lime`}>{collected.crates}</span>
        <div aria-hidden="true" className="flex h-9 items-end gap-1.5">
          {collected.daily.map((count, index) => (
            <span
              key={index}
              className={count === peak ? 'flex-1 rounded bg-lime' : 'flex-1 rounded bg-white/[.14]'}
              style={{ height: `${Math.max((count / peak) * 100, 6)}%` }}
            />
          ))}
        </div>
      </Card>

      <Card className="flex flex-col gap-3.5 p-[22px]">
        <div className="flex items-center justify-between gap-2">
          <span className="text-sm text-muted">Crates packed</span>
          <IconBubble tone="success">
            <PackageCheck size={18} />
          </IconBubble>
        </div>
        <span className={value}>{packed.crates}</span>
        <span className="text-[13px] text-muted">
          {packed.rejected} rejected at grading · {packed.flagged} over-count flagged
        </span>
      </Card>

      <Card className="flex flex-col gap-3.5 p-[22px]">
        <div className="flex items-center justify-between gap-2">
          <span className="text-sm text-muted">Ready for certificate</span>
          <IconBubble tone={ready.with_gaps ? 'danger' : 'success'}>
            {ready.with_gaps ? <ShieldAlert size={18} /> : <ShieldCheck size={18} />}
          </IconBubble>
        </div>
        <span className={value}>
          {ready.crates}
          <span className="text-xl font-semibold text-muted"> / {ready.of}</span>
        </span>
        <div className="flex flex-col gap-1.5">
          <div
            role="progressbar"
            aria-label="Crates ready for certificate"
            aria-valuenow={readyShare}
            aria-valuemin={0}
            aria-valuemax={100}
            className="flex h-2 overflow-hidden rounded bg-danger-bg"
          >
            <span className="rounded bg-forest-soft" style={{ width: `${readyShare}%` }} />
          </div>
          <span className={ready.with_gaps ? 'text-[13px] font-semibold text-danger-ink' : 'text-[13px] text-muted'}>
            {ready.with_gaps ? `${ready.with_gaps} crates have gaps` : 'No open gaps'}
          </span>
        </div>
      </Card>

      <Card className="flex flex-col gap-3.5 p-[22px]">
        <div className="flex items-center justify-between gap-2">
          <span className="text-sm text-muted">Waiting to sync</span>
          <IconBubble tone="warning">
            <RefreshCw size={18} />
          </IconBubble>
        </div>
        <span className={value}>{unsynced.events}</span>
        <span className="text-[13px] text-muted">
          events on {unsynced.devices} offline {unsynced.devices === 1 ? 'phone' : 'phones'}
        </span>
      </Card>
    </section>
  );
}
