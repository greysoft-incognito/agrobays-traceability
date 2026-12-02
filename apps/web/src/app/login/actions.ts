'use server';

import { ApiError } from '@agrobays/api-client';
import { redirect } from 'next/navigation';
import { api, guestApi } from '@/lib/api';
import { routes } from '@/lib/routes';
import { Session } from '@/lib/session';

export type LoginState = {
  email: string;
  error: string | null;
  fieldErrors: Partial<Record<'email' | 'password', string>>;
};

/** Only same-site paths are allowed as a post-login destination. Browsers read `\` as `/`, so `/\host` is refused too. */
function safeNext(value: FormDataEntryValue | null): string {
  const next = typeof value === 'string' ? value : '';

  return /^\/(?![\/\\])[^\\\s]*$/.test(next) ? next : '/';
}

export async function login(_state: LoginState, form: FormData): Promise<LoginState> {
  const email = String(form.get('email') ?? '').trim().toLowerCase();
  const password = String(form.get('password') ?? '');
  const fieldErrors: LoginState['fieldErrors'] = {};

  if (!/^\S+@\S+\.\S+$/.test(email)) {
    fieldErrors.email = 'Enter the email address you were invited with.';
  }

  if (!password) {
    fieldErrors.password = 'Enter your password.';
  }

  if (Object.keys(fieldErrors).length) {
    return { email, error: null, fieldErrors };
  }

  let destination = safeNext(form.get('next'));

  try {
    const session = await guestApi().auth.login({ email, password });

    await Session.start(session.token, session.expires_at);

    if (!session.user.tenant) {
      destination = routes.waiting;
    }
  } catch (error) {
    if (error instanceof ApiError && (error.isValidation || error.isUnauthorized)) {
      return { email, error: error.message, fieldErrors: {} };
    }

    return { email, error: 'We could not reach the server. Try again in a moment.', fieldErrors: {} };
  }

  redirect(destination);
}

export async function logout(): Promise<void> {
  const token = await Session.token();

  if (token) {
    await (await api()).auth.logout().catch(() => null);
  }

  await Session.end();
  redirect('/login');
}
