import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import type { ReactNode } from 'react';

/** Page title with a link back to where the page was opened from. */
export function BackHeader({
  href,
  back,
  title,
  children,
}: {
  href: string;
  back: string;
  title: ReactNode;
  children?: ReactNode;
}) {
  return (
    <header className="flex flex-col gap-3">
      <Link
        href={href}
        className="flex w-fit items-center gap-1.5 text-sm font-semibold text-muted hover:text-ink"
      >
        <ArrowLeft aria-hidden="true" size={16} />
        {back}
      </Link>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="m-0 text-[34px] leading-tight font-extrabold tracking-[-0.02em]">{title}</h1>
        {children}
      </div>
    </header>
  );
}
