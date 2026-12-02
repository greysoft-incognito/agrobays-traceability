'use client';

import { buttonClasses } from '@agrobays/ui/web';
import { ArrowRight, KeyRound, Loader2, Lock, Mail, UserRound } from 'lucide-react';
import { useActionState } from 'react';
import { signUp } from '@/app/signup/actions';
import { AuthField } from './AuthField';


const inputClass =
  'h-full min-w-0 flex-1 border-0 bg-transparent text-[15px] font-medium text-ink outline-none placeholder:text-label';

/** With an `invite` the account is created through it; an emailed invite fixes the address. */
export function SignUpForm({ invite }: { invite?: { code: string; email: string | null } }) {
  const [state, action, pending] = useActionState(signUp, {
    name: '',
    email: invite?.email ?? '',
    invite: invite?.code ?? '',
    error: null,
    fieldErrors: {},
  });
  const errors = state.fieldErrors;
  const lockedEmail = invite?.email ?? null;

  return (
    <form action={action} className="flex flex-col gap-5" noValidate>
      {invite ? <input type="hidden" name="invite" value={invite.code} /> : null}

      {state.error ? (
        <p
          role="alert"
          className="m-0 rounded-2xl bg-danger-bg px-4 py-3 text-sm font-semibold text-danger-ink"
        >
          {state.error}
        </p>
      ) : null}

      <AuthField
        id="name"
        label="Full name"
        icon={<UserRound aria-hidden="true" size={18} />}
        error={errors.name}
      >
        <input
          id="name"
          name="name"
          autoComplete="name"
          defaultValue={state.name}
          placeholder="Amina Bello"
          aria-invalid={Boolean(errors.name)}
          aria-describedby={errors.name ? 'name-error' : undefined}
          className={inputClass}
        />
      </AuthField>

      <AuthField
        id="email"
        label="Work email"
        icon={<Mail aria-hidden="true" size={18} />}
        error={errors.email}
      >
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          defaultValue={lockedEmail ?? state.email}
          readOnly={Boolean(lockedEmail)}
          placeholder="you@company.com"
          aria-invalid={Boolean(errors.email)}
          aria-describedby={errors.email ? 'email-error' : undefined}
          className={inputClass}
        />
      </AuthField>

      <AuthField
        id="password"
        label="Password"
        icon={<Lock aria-hidden="true" size={18} />}
        error={errors.password}
      >
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="new-password"
          placeholder="At least 8 characters"
          aria-invalid={Boolean(errors.password)}
          aria-describedby={errors.password ? 'password-error' : undefined}
          className={inputClass}
        />
      </AuthField>

      <AuthField
        id="password_confirmation"
        label="Confirm password"
        icon={<KeyRound aria-hidden="true" size={18} />}
        error={errors.password_confirmation}
      >
        <input
          id="password_confirmation"
          name="password_confirmation"
          type="password"
          autoComplete="new-password"
          placeholder="Type it again"
          aria-invalid={Boolean(errors.password_confirmation)}
          aria-describedby={
            errors.password_confirmation ? 'password_confirmation-error' : undefined
          }
          className={inputClass}
        />
      </AuthField>

      <button
        type="submit"
        disabled={pending}
        className={buttonClasses('primary', 'mt-2 h-14 text-[15px]')}
      >
        {pending ? (
          <Loader2 aria-hidden="true" size={18} className="animate-spin text-lime" />
        ) : null}
        {pending ? 'Creating account' : 'Create account'}
        {pending ? null : <ArrowRight aria-hidden="true" size={18} className="text-lime" />}
      </button>
    </form>
  );
}
