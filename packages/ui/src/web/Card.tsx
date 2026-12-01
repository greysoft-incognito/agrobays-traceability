import type { ComponentPropsWithoutRef, ElementType } from 'react';
import { cn } from './cn';

type CardProps<T extends ElementType> = {
  as?: T;
  tone?: 'surface' | 'forest';
} & ComponentPropsWithoutRef<T>;

/** Borderless panel with the soft drop shadow used across the app. */
export function Card<T extends ElementType = 'section'>({
  as,
  tone = 'surface',
  className,
  ...rest
}: CardProps<T>) {
  const Component = as ?? 'section';

  return (
    <Component
      className={cn(
        'min-w-0 rounded-card',
        tone === 'surface' ? 'bg-surface shadow-card' : 'bg-forest text-white',
        className,
      )}
      {...rest}
    />
  );
}
