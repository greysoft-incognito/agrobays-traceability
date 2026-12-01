import type { ReactNode } from 'react';
import { cn } from './cn';

export type TimelineItem = {
  id: string;
  title: ReactNode;
  meta?: ReactNode;
  aside?: ReactNode;
  highlight?: boolean;
};

/** Vertical event list with a dot and connector per item; the highlighted dot is amber. */
export function Timeline({ items, className }: { items: TimelineItem[]; className?: string }) {
  return (
    <ol className={cn('m-0 flex list-none flex-col p-0', className)}>
      {items.map((item, index) => {
        const last = index === items.length - 1;

        return (
          <li key={item.id} className="flex gap-3.5">
            <div className="flex flex-col items-center">
              <span
                className={cn(
                  'mt-1.5 size-2.5 shrink-0 rounded-full',
                  item.highlight ? 'bg-amber' : 'bg-forest-soft',
                )}
              />
              {last ? null : <span className="w-0.5 flex-1 bg-line" />}
            </div>
            <div className={cn('flex min-w-0 flex-1 justify-between gap-3', !last && 'pb-[18px]')}>
              <div className="flex min-w-0 flex-col gap-0.5">
                <span className="text-sm font-semibold">{item.title}</span>
                {item.meta ? <span className="text-[13px] text-muted">{item.meta}</span> : null}
              </div>
              {item.aside ? (
                <span className="shrink-0 text-[13px] text-muted">{item.aside}</span>
              ) : null}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
