import type { UsageMonth } from '@agrobays/api-client';
import { Chip } from '@agrobays/ui/web';
import { Smartphone } from 'lucide-react';
import type { ReactNode } from 'react';
import { money } from '@/lib/format';

/** One metered month: who or when, active devices, rate and charge, and whether it is closed. */
export function UsageRow({
  usage,
  title,
  detail,
}: {
  usage: UsageMonth;
  title: ReactNode;
  detail?: ReactNode;
}) {
  const devices = Number(usage.active_devices);

  return (
    <li className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-2 rounded-2xl px-3 py-3.5 sm:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_minmax(0,1fr)_auto]">
      <span className="col-start-1 row-start-1 flex min-w-0 flex-col gap-0.5">
        <span className="truncate text-[15px] font-bold text-ink">{title}</span>
        {detail ? <span className="truncate text-[13px] text-muted">{detail}</span> : null}
      </span>
      <span className="col-span-2 flex items-center gap-2 text-sm font-semibold text-ink-soft sm:col-span-1 sm:col-start-2 sm:row-start-1">
        <Smartphone aria-hidden="true" size={16} className="text-muted" />
        {devices} {devices === 1 ? 'device' : 'devices'}
      </span>
      <span className="col-span-2 text-sm text-muted sm:col-span-1 sm:col-start-3 sm:row-start-1">
        {usage.amount !== null ? (
          <>
            <span className="font-bold text-ink">{money(usage.amount, usage.currency)}</span>
            {usage.rate !== null ? <> · {money(usage.rate, usage.currency)} each</> : null}
          </>
        ) : (
          'No price set'
        )}
      </span>
      <span className="col-start-2 row-start-1 justify-self-end sm:col-start-4">
        {usage.closed ? <Chip tone="neutral">Closed</Chip> : <Chip tone="lime">In progress</Chip>}
      </span>
    </li>
  );
}
