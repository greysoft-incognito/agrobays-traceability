import { cn } from './cn';

export function initialsOf(name: string): string {
  const words = name.replace(/[^\p{L}\p{N}\s]/gu, ' ').trim().split(/\s+/);

  return words
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase() ?? '')
    .join('');
}

export function Avatar({
  name,
  initials,
  className,
}: {
  name: string;
  initials?: string;
  className?: string;
}) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'flex size-11 shrink-0 items-center justify-center rounded-[14px] bg-lime-soft text-sm font-bold text-forest-soft',
        className,
      )}
    >
      {initials ?? initialsOf(name)}
    </span>
  );
}
