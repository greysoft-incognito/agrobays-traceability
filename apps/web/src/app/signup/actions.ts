'use server';

import { ApiError } from '@agrobays/api-client';
import { redirect } from 'next/navigation';
import { guestApi } from '@/lib/api';
import { routes } from '@/lib/routes';
import { Session } from '@/lib/session';

type Field = 'name' | 'email' | 'password' | 'password_confirmation';

export type SignUpState = {
  name: string;
  email: string;
  invite: string;
  error: string | null;
  fieldErrors: Partial<Record<Field, string>>;
};

export async function signUp(_state: SignUpState, form: FormData): Promise<SignUpState> {
  const name = String(form.get('name') ?? '').trim();
  const email = String(form.get('email') ?? '')
    .trim()
    .toLowerCase();
  const password = String(form.get('password') ?? '');
  const confirmation = String(form.get('password_confirmation') ?? '');
  const invite = String(form.get('invite') ?? '').trim();
  const fieldErrors: SignUpState['fieldErrors'] = {};

  if (!name) {
    fieldErrors.name = 'Enter your full name.';
  }

  if (!/^\S+@\S+\.\S+$/.test(email)) {
    fieldErrors.email = 'Enter a valid email address.';
  }

  if (password.length < 8) {
    fieldErrors.password = 'Use at least 8 characters.';
  } else if (password !== confirmation) {
    fieldErrors.password_confirmation = 'The passwords do not match.';
  }

  if (Object.keys(fieldErrors).length) {
    return { name, email, invite, error: null, fieldErrors };
  }

  let joinedWorkspace = false;

  try {
    const { token, user } = await guestApi().auth.register({
      name,
      email,
      password,
      password_confirmation: confirmation,
      ...(invite ? { invite } : {}),
    });

    joinedWorkspace = Boolean(user.tenant);
    await Session.start(token, null);
  } catch (error) {
    if (error instanceof ApiError && error.isValidation) {
      const errors = Object.fromEntries(
        Object.entries(error.errors).map(([key, messages]) => [key, messages[0] ?? '']),
      );

      return {
        name,
        email,
        invite,
        error: errors.invite ?? null,
        fieldErrors: errors,
      };
    }

    if (error instanceof ApiError && error.isForbidden) {
      return { name, email, invite, error: error.message, fieldErrors: {} };
    }

    return {
      name,
      email,
      invite,
      error: 'We could not reach the server. Try again in a moment.',
      fieldErrors: {},
    };
  }

  redirect(joinedWorkspace ? routes.home : routes.waiting);
}
