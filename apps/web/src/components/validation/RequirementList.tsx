import type { RequirementResult } from '@agrobays/api-client';
import { Card, Chip, cn } from '@agrobays/ui/web';
import { Check, X } from 'lucide-react';

export function RequirementList({ requirements }: { requirements: RequirementResult[] }) {
  return (
    <Card aria-labelledby="req-h" className="flex flex-[2_1_520px] flex-col gap-3 p-7">
      <h2 id="req-h" className="m-0 mb-1 text-lg font-bold">
        Requirements, across the batch and its full ancestry
      </h2>
      <ul className="m-0 flex list-none flex-col gap-3 p-0">
        {requirements.map((requirement) => {
          const gap = requirement.result === 'gap';

          return (
            <li
              key={requirement.key}
              className={cn('flex items-start gap-4 rounded-2xl p-4', gap ? 'bg-danger-soft' : 'bg-subtle')}
            >
              <span
                aria-hidden="true"
                className={cn(
                  'flex size-8 shrink-0 items-center justify-center rounded-full',
                  gap ? 'bg-danger-bg text-danger-ink' : 'bg-success-bg text-success-ink',
                )}
              >
                {gap ? <X size={16} strokeWidth={3} /> : <Check size={16} strokeWidth={3} />}
              </span>
              <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                <span className="text-[15px] font-bold">{requirement.title}</span>
                <span className="text-[13px] text-muted">{requirement.scope}</span>
                {requirement.fix ? (
                  <span className="text-[13px] font-semibold text-danger-ink">{requirement.fix}</span>
                ) : null}
              </div>
              <Chip tone={gap ? 'danger' : 'success'}>{gap ? (requirement.gap_label ?? 'Gap') : 'Met'}</Chip>
            </li>
          );
        })}
      </ul>
    </Card>
  );
}
