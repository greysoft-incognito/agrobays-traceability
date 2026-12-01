import type { ComponentPropsWithoutRef, ReactNode } from 'react';
import { cn } from './cn';

export type ButtonVariant = 'primary' | 'lime' | 'soft' | 'surface' | 'danger';

const variants: Record<ButtonVariant, string> = {
  primary: 'bg-forest text-white hover:bg-[#173a2b]',
  lime: 'bg-lime text-forest hover:bg-[#b5e055]',
  soft: 'bg-line text-ink hover:bg-[#d9e0d5]',
  surface: 'bg-surface text-ink shadow-control hover:bg-subtle',
  danger: 'bg-danger-ink text-white hover:bg-[#8a221a]',
};

export function buttonClasses(variant: ButtonVariant = 'primary', className?: string): string {
  return cn(
    'inline-flex h-12 items-center justify-center gap-2 rounded-[14px] px-5 text-sm font-bold whitespace-nowrap transition-colors',
    'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest-soft',
    'disabled:cursor-not-allowed disabled:opacity-60',
    variants[variant],
    className,
  );
}

type ButtonProps = ComponentPropsWithoutRef<'button'> & {
  variant?: ButtonVariant;
  icon?: ReactNode;
};

export function Button({ variant, icon, className, children, type = 'button', ...rest }: ButtonProps) {
  return (
    <button type={type} className={buttonClasses(variant, className)} {...rest}>
      {icon ? (
        <span className={cn('flex', variant === 'primary' || !variant ? 'text-lime' : undefined)}>
          {icon}
        </span>
      ) : null}
      {children}
    </button>
  );
}
