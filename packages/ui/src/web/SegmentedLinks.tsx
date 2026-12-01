import type { ReactNode } from 'react';
import { cn } from './cn';

export type Segment = {
  key: string;
  label: ReactNode;
  href: string;
};

type LinkComponent = (props: {
  href: string;
  className?: string;
  children: ReactNode;
  'aria-current'?: 'page' | undefined;
}) => ReactNode;

/**
 * Segmented control built from links, so switching views is a server navigation.
 * The host app passes its router-aware link component.
 */
export function SegmentedLinks({
  segments,
  active,
  label,
  link: Link,
  className,
}: {
  segments: Segment[];
  active: string;
  label: string;
  link: LinkComponent;
  className?: string;
}) {
  return (
    <nav
      aria-label={label}
      className={cn('flex items-center gap-1 rounded-[14px] bg-line p-1', className)}
    >
      {segments.map((segment) => {
        const on = segment.key === active;

        return (
          <Link
            key={segment.key}
            href={segment.href}
            aria-current={on ? 'page' : undefined}
            className={cn(
              'flex h-10 items-center rounded-xl px-4 text-[13px] font-semibold whitespace-nowrap transition-colors',
              on ? 'bg-surface text-ink shadow-[0_1px_3px_rgba(15,42,31,.12)]' : 'text-muted hover:text-ink',
            )}
          >
            {segment.label}
          </Link>
        );
      })}
    </nav>
  );
}
