import type { ReactNode } from 'react';
import type { Tone } from '../tokens';
import { cn } from './cn';
import { toneClasses } from './tones';

const sizes = {
  sm: 'size-8 rounded-[10px]',
  md: 'size-10 rounded-xl',
  lg: 'size-11 rounded-[14px]',
};

export function IconBubble({
  tone = 'neutral',
  size = 'md',
  className,
  children,
}: {
  tone?: Tone | 'forest';
  size?: keyof typeof sizes;
  className?: string;
  children: ReactNode;
}) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'flex shrink-0 items-center justify-center',
        sizes[size],
        tone === 'forest' ? 'bg-forest text-lime' : toneClasses[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}
