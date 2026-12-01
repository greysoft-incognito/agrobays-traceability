import { cn } from '@agrobays/ui/web';
import type { ReactNode } from 'react';

/** A large labelled input row for the sign-in and sign-up cards. */
export function AuthField({
  id,
  label,
  icon,
  error,
  children,
}: {
  id: string;
  label: string;
  icon: ReactNode;
  error?: string;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="text-[13px] font-semibold text-ink-soft">
        {label}
      </label>
      <div
        className={cn(
          'flex h-14 items-center gap-3 rounded-2xl bg-subtle px-4 text-muted transition-shadow',
          'focus-within:bg-surface focus-within:shadow-[0_0_0_3px_rgba(196,235,107,.6)]',
          error && 'bg-danger-soft shadow-[0_0_0_2px_rgba(161,42,32,.25)]',
        )}
      >
        {icon}
        {children}
      </div>
      {error ? (
        <span id={`${id}-error`} className="text-[13px] font-semibold text-danger-ink">
          {error}
        </span>
      ) : null}
    </div>
  );
}
