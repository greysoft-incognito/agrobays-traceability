import type { DashboardSummary } from '@agrobays/api-client';
import { Card, Chip, cn } from '@agrobays/ui/web';
import { Check } from 'lucide-react';
import { SectionHeading } from '@/components/common/SectionHeading';

export function CycleProgress({ cycle }: { cycle: DashboardSummary['cycle'] }) {
  return (
    <Card aria-labelledby="cycle-h" className="flex flex-col gap-6 p-7">
      <SectionHeading id="cycle-h" aside={<Chip tone="warning">{cycle.status_label}</Chip>}>
        This week&apos;s egg cycle
      </SectionHeading>
      <div className="overflow-x-auto">
        <ol className="m-0 grid min-w-[640px] list-none grid-cols-5 p-0">
          {cycle.steps.map((step, index) => {
            const last = index === cycle.steps.length - 1;

            return (
              <li key={step.key} className="flex flex-col gap-3" aria-current={step.state === 'current' ? 'step' : undefined}>
                <div className="flex items-center">
                  <span
                    className={cn(
                      'flex size-8 shrink-0 items-center justify-center rounded-full',
                      step.state === 'done' && 'bg-forest-soft text-white',
                      step.state === 'current' && 'bg-amber shadow-[0_0_0_6px_var(--agb-warning-bg)]',
                      step.state === 'upcoming' && 'bg-line',
                    )}
                  >
                    {step.state === 'done' ? <Check aria-hidden="true" size={16} strokeWidth={3} /> : null}
                    {step.state === 'current' ? <span className="size-2.5 rounded-full bg-forest" /> : null}
                  </span>
                  {last ? null : (
                    <span className={cn('h-[3px] flex-1', step.state === 'done' ? 'bg-forest-soft' : 'bg-line')} />
                  )}
                </div>
                <div className="flex flex-col gap-0.5 pr-3">
                  <span className="text-[15px] font-bold">{step.label}</span>
                  <span className="text-[13px] text-muted">{step.detail}</span>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </Card>
  );
}
