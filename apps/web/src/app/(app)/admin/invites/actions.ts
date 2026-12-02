'use server';

import type { AccessLevel, InviteOptions, SignupInvite } from '@agrobays/api-client';
import { revalidatePath } from 'next/cache';
import { api } from '@/lib/api';
import { FormFailure, text, type FormState } from '@/lib/forms';
import { zoneOffset } from '@/lib/format';
import { routes } from '@/lib/routes';

const FORBIDDEN = 'Only platform admins can invite people.';

const MAX_PER_REQUEST = 500;

export type InviteSettingsValues = {
  expires_at: string;
  workspace_id: string;
  access_level: string;
};

export type EmailInviteValues = InviteSettingsValues & { emails: string };

export type InviteCodeValues = InviteSettingsValues & { count: string; max_uses: string };

/** After a send: who was invited and who already had an account. */
export type EmailInviteState = FormState<EmailInviteValues> & {
  sent?: SignupInvite[];
  registered?: string[];
};

export type InviteCodeState = FormState<InviteCodeValues> & {
  codes?: SignupInvite[];
  batch?: string;
};

export type InviteActionState = { error: string | null; done: string | null };

function settings(form: FormData): InviteSettingsValues {
  return {
    expires_at: text(form, 'expires_at') ?? '',
    workspace_id: text(form, 'workspace_id') ?? '',
    access_level: text(form, 'access_level') ?? '',
  };
}

/** A picked expiry day lasts until the end of that day where the app shows dates. */
function options(values: InviteSettingsValues): InviteOptions {
  return {
    expires_at: values.expires_at ? `${values.expires_at}T23:59:59${zoneOffset}` : null,
    workspace_id: values.workspace_id || null,
    access_level: values.workspace_id
      ? ((values.access_level || null) as AccessLevel | null)
      : null,
  };
}

function settingsErrors(values: InviteSettingsValues): Record<string, string> {
  return values.workspace_id && !values.access_level
    ? { access_level: 'Choose the access they get in the workspace.' }
    : {};
}

/** Splits pasted addresses on commas, semicolons, spaces and new lines. */
function emailsOf(raw: string): string[] {
  return [
    ...new Set(
      raw
        .split(/[\s,;]+/)
        .map((email) => email.trim().toLowerCase())
        .filter(Boolean),
    ),
  ];
}

/** Folds the API's `emails.N` errors into the one textarea, naming the address. */
function emailErrors(errors: Record<string, string>, emails: string[]): Record<string, string> {
  return Object.fromEntries(
    Object.entries(errors).map(([key, message]) => {
      const index = /^emails\.(\d+)$/.exec(key)?.[1];

      return index === undefined
        ? [key, message]
        : ['emails', `${emails[Number(index)]}: ${message}`];
    }),
  );
}

export async function sendEmailInvites(
  _state: EmailInviteState,
  form: FormData,
): Promise<EmailInviteState> {
  const values: EmailInviteValues = { ...settings(form), emails: String(form.get('emails') ?? '') };
  const emails = emailsOf(values.emails);
  const invalid = emails.filter((email) => !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email));
  const errors = settingsErrors(values);

  if (!emails.length) {
    errors.emails = 'Add at least one email address.';
  } else if (emails.length > MAX_PER_REQUEST) {
    errors.emails = `Send up to ${MAX_PER_REQUEST} invites at a time. You added ${emails.length}.`;
  } else if (invalid.length) {
    errors.emails = `Check ${invalid.slice(0, 3).join(', ')}${invalid.length > 3 ? ` and ${invalid.length - 3} more` : ''}.`;
  }

  if (Object.keys(errors).length) {
    return { status: 'error', message: null, errors, values };
  }

  try {
    const result = await (await api()).invites.inviteEmails({ emails, ...options(values) });

    revalidatePath(routes.invites());

    return {
      status: 'done',
      message: null,
      errors: {},
      values: { ...values, emails: '' },
      sent: result.invites,
      registered: result.registered,
    };
  } catch (error) {
    const failure = FormFailure.from(error, FORBIDDEN);

    return { ...failure.state(values), errors: emailErrors(failure.errors, emails) };
  }
}

export async function generateInviteCodes(
  _state: InviteCodeState,
  form: FormData,
): Promise<InviteCodeState> {
  const values: InviteCodeValues = {
    ...settings(form),
    count: text(form, 'count') ?? '',
    max_uses: text(form, 'max_uses') ?? '',
  };
  const count = Number(values.count);
  const maxUses = Number(values.max_uses);
  const errors = settingsErrors(values);

  if (!Number.isInteger(count) || count < 1 || count > MAX_PER_REQUEST) {
    errors.count = `Generate between 1 and ${MAX_PER_REQUEST} codes.`;
  }

  if (!Number.isInteger(maxUses) || maxUses < 1) {
    errors.max_uses = 'Each code must admit at least one person.';
  }

  if (Object.keys(errors).length) {
    return { status: 'error', message: null, errors, values };
  }

  try {
    const result = await (
      await api()
    ).invites.generateCodes({
      count,
      max_uses: maxUses,
      ...options(values),
    });

    revalidatePath(routes.invites());

    return {
      status: 'done',
      message: null,
      errors: {},
      values,
      codes: result.codes,
      batch: result.batch,
    };
  } catch (error) {
    return FormFailure.from(error, FORBIDDEN).state(values);
  }
}

export async function resendInvite(
  _state: InviteActionState,
  form: FormData,
): Promise<InviteActionState> {
  try {
    await (await api()).invites.resend(Number(form.get('id')));
  } catch (error) {
    return { error: FormFailure.from(error, FORBIDDEN).message, done: null };
  }

  revalidatePath(routes.invites());

  return { error: null, done: 'Sent again' };
}

export async function revokeInvite(
  _state: InviteActionState,
  form: FormData,
): Promise<InviteActionState> {
  try {
    await (await api()).invites.revoke([Number(form.get('id'))]);
  } catch (error) {
    return { error: FormFailure.from(error, FORBIDDEN).message, done: null };
  }

  revalidatePath(routes.invites());

  return { error: null, done: 'Withdrawn' };
}
