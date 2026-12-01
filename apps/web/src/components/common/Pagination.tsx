import type { PaginationMeta } from '@agrobays/api-client';
import { cn } from '@agrobays/ui/web';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import Link from 'next/link';

/** Previous/next links that keep the rest of the query string. */
export function Pagination({
  meta,
  href,
  noun,
}: {
  meta: PaginationMeta;
  href: (page: number) => string;
  noun: string;
}) {
  if (meta.last_page <= 1) {
    return null;
  }

  const step = (page: number, label: string, icon: React.ReactNode, disabled: boolean) =>
    disabled ? (
      <span aria-disabled="true" className="flex size-10 items-center justify-center rounded-xl text-line">
        {icon}
        <span className="sr-only">{label}</span>
      </span>
    ) : (
      <Link
        href={href(page)}
        className="flex size-10 items-center justify-center rounded-xl bg-canvas text-ink hover:bg-line"
      >
        {icon}
        <span className="sr-only">{label}</span>
      </Link>
    );

  return (
    <nav aria-label={`${noun} pages`} className={cn('flex items-center justify-between gap-3 px-4 pt-2')}>
      <span className="text-[13px] text-muted">
        {meta.from} to {meta.to} of {meta.total} {noun}
      </span>
      <div className="flex gap-2">
        {step(meta.current_page - 1, 'Previous page', <ChevronLeft size={18} aria-hidden="true" />, meta.current_page <= 1)}
        {step(meta.current_page + 1, 'Next page', <ChevronRight size={18} aria-hidden="true" />, meta.current_page >= meta.last_page)}
      </div>
    </nav>
  );
}
