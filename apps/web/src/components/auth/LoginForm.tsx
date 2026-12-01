'use client';

import { buttonClasses, cn } from '@agrobays/ui/web';
import { ArrowRight, Loader2, Lock, Mail } from 'lucide-react';
import { useSearchParams } from 'next/navigation';
import { useActionState, type ReactNode } from 'react';
import { login, type LoginState } from '@/app/login/actions';

const initial: LoginState = { email: '', error: null, fieldErrors: {} };

function Field({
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

export function LoginForm() {
  const params = useSearchParams();
  const [state, action, pending] = useActionState(login, initial);
  const expired = params.get('expired') === '1';

  return (
    <form action={action} className="flex flex-col gap-5" noValidate>
      <input type="hidden" name="next" value={params.get('next') ?? '/'} />

      {state.error || expired ? (
        <p
          role="alert"
          className="m-0 rounded-2xl bg-danger-bg px-4 py-3 text-sm font-semibold text-danger-ink"
        >
          {state.error ?? 'Your session ended. Sign in again to continue.'}
        </p>
      ) : null}

      <Field
        id="email"
        label="Work email"
        icon={<Mail aria-hidden="true" size={18} />}
        error={state.fieldErrors.email}
      >
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          defaultValue={state.email}
          placeholder="you@company.com"
          aria-invalid={Boolean(state.fieldErrors.email)}
          aria-describedby={state.fieldErrors.email ? 'email-error' : undefined}
          className="h-full min-w-0 flex-1 border-0 bg-transparent text-[15px] font-medium text-ink outline-none placeholder:text-label"
        />
      </Field>

      <Field
        id="password"
        label="Password"
        icon={<Lock aria-hidden="true" size={18} />}
        error={state.fieldErrors.password}
      >
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          placeholder="Your password"
          aria-invalid={Boolean(state.fieldErrors.password)}
          aria-describedby={state.fieldErrors.password ? 'password-error' : undefined}
          className="h-full min-w-0 flex-1 border-0 bg-transparent text-[15px] font-medium text-ink outline-none placeholder:text-label"
        />
      </Field>

      <button type="submit" disabled={pending} className={buttonClasses('primary', 'mt-2 h-14 text-[15px]')}>
        {pending ? (
          <Loader2 aria-hidden="true" size={18} className="animate-spin text-lime" />
        ) : null}
        {pending ? 'Signing in' : 'Sign in'}
        {pending ? null : <ArrowRight aria-hidden="true" size={18} className="text-lime" />}
      </button>
    </form>
  );
}
