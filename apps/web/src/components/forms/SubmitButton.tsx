'use client';

import { buttonClasses, type ButtonVariant } from '@agrobays/ui/web';
import { Loader2 } from 'lucide-react';
import type { ReactNode } from 'react';
import { useFormStatus } from 'react-dom';

/** Submit button that spins and locks while its form's action runs. */
export function SubmitButton({
  children,
  pendingLabel,
  icon,
  variant = 'primary',
  className,
  name,
  value,
}: {
  children: ReactNode;
  pendingLabel: string;
  icon?: ReactNode;
  variant?: ButtonVariant;
  className?: string;
  name?: string;
  value?: string;
}) {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      name={name}
      value={value}
      disabled={pending}
      className={buttonClasses(variant, className)}
    >
      {pending ? <Loader2 aria-hidden="true" size={18} className="animate-spin" /> : icon}
      {pending ? pendingLabel : children}
    </button>
  );
}
