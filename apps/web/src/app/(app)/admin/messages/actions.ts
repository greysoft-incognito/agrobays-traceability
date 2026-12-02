'use server';

import { ApiError, type MessageChanges } from '@agrobays/api-client';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { api } from '@/lib/api';
import { FormFailure, type FormState } from '@/lib/forms';
import { routes } from '@/lib/routes';

const PLATFORM_ONLY = 'Only platform admins can change messages.';

export type MessageValues = { subject: string; body: string; sms: string };

/** Saves a message. A field left empty or equal to its default goes back to the default. */
export async function saveMessage(
  _state: FormState<MessageValues>,
  form: FormData,
): Promise<FormState<MessageValues>> {
  const key = String(form.get('message') ?? '');
  const values: MessageValues = {
    subject: String(form.get('subject') ?? ''),
    body: String(form.get('body') ?? ''),
    sms: String(form.get('sms') ?? ''),
  };
  const client = await api();

  try {
    const message = await client.messages.find(key);
    const changes: MessageChanges = {};

    for (const field of ['subject', 'body', 'sms'] as const) {
      if (message.defaults[field] === null) {
        continue;
      }

      const value = values[field].trim();

      changes[field] = value === '' || value === message.defaults[field]?.trim() ? null : value;
    }

    await client.messages.update(key, changes);
  } catch (error) {
    return FormFailure.from(error, PLATFORM_ONLY).state(values);
  }

  revalidatePath(routes.messages());

  return { status: 'done', message: 'Message saved.', errors: {}, values };
}

/** Puts every field of a message back to its default. */
export async function resetMessage(form: FormData): Promise<void> {
  const key = String(form.get('message') ?? '');

  try {
    await (await api()).messages.reset(key);
  } catch (error) {
    if (!(error instanceof ApiError)) {
      throw error;
    }

    if (error.isUnauthorized) {
      redirect('/login?expired=1');
    }

    redirect(routes.messages(key, 'unavailable'));
  }

  revalidatePath(routes.messages());
  redirect(routes.messages(key, 'reset'));
}
