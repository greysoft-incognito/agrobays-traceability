import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';

export function SetupHeader({
  back,
  title,
  backLabel = 'Workspace setup',
}: {
  back: string;
  title: string;
  backLabel?: string;
}) {
  return (
    <header className="flex flex-col gap-3">
      <Link
        href={back}
        className="flex w-fit items-center gap-1.5 text-sm font-semibold text-muted hover:text-ink"
      >
        <ArrowLeft aria-hidden="true" size={16} />
        {backLabel}
      </Link>
      <h1 className="m-0 text-[34px] leading-tight font-extrabold tracking-[-0.02em]">{title}</h1>
    </header>
  );
}
