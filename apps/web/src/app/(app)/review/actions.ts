'use server';

import { redirect } from 'next/navigation';
import { api, guard } from '@/lib/api';
import { FormFailure, text } from '@/lib/forms';
import { PayloadEditor } from '@/lib/payload';
import { routes } from '@/lib/routes';
import { uuidv7 } from '@/lib/uuid';

export type CorrectionState = {
  message: string | null;
  errors: Record<string, string>;
  /** What the member typed, so a failed save keeps it. */
  values: Record<string, string>;
};

/**
 * Records an `entry.corrected` event that replaces the flagged one. The original stays on record,
 * marked as superseded; the API checks the corrected payload against its type's schema.
 */
export async function correctEvent(
  _state: CorrectionState,
  form: FormData,
): Promise<CorrectionState> {
  const values = Object.fromEntries(
    [...form.entries()].map(([key, value]) => [key, String(value)]),
  );
  const client = await api();
  const event = await guard(client.events.find(String(form.get('event') ?? '')));
  const reason = text(form, 'reason');
  const { payload, errors, changed } = PayloadEditor.forEvent(event).apply(form);

  if (!reason || reason.length < 3) {
    errors.reason = 'Say what was wrong, in a few words.';
  }

  if (Object.keys(errors).length) {
    return { message: null, errors, values };
  }

  if (!changed) {
    return {
      message:
        'Change at least one value. A correction with the same values would be flagged again.',
      errors: {},
      values,
    };
  }

  let recorded;

  try {
    recorded = await client.events.record({
      id: uuidv7(),
      type: 'entry.corrected',
      stage: event.stage,
      schema_version: 1,
      occurred_at: new Date().toISOString(),
      site_id: event.site_id,
      supersedes: event.id,
      payload: {
        reason,
        corrected_type: PayloadEditor.correctedType(event),
        corrected_payload: payload,
      },
    });
  } catch (error) {
    const failure = FormFailure.from(error, 'Only client admins and operators can correct events.');
    const fieldErrors = Object.fromEntries(
      Object.entries(failure.errors).map(([key, message]) => [
        key.replace(/^payload\.(corrected_payload\.)?/, ''),
        message,
      ]),
    );

    return { message: failure.message, errors: fieldErrors, values };
  }

  redirect(
    recorded.status === 'flagged'
      ? `${routes.review(recorded.id)}&notice=still-flagged`
      : `${routes.review()}?notice=corrected`,
  );
}
