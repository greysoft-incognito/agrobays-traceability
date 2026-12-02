import 'server-only';
import { ApiError } from '@agrobays/api-client';
import { redirect } from 'next/navigation';

export type FieldErrors = Record<string, string>;

/** What a form's server action answers with when it does not navigate away. */
export type FormState<V = Record<string, string>> = {
  status: 'idle' | 'done' | 'error';
  message: string | null;
  errors: FieldErrors;
  values: V;
};

/** Turns a failed API write into a message and per-field errors a form can show. */
export class FormFailure {
  constructor(
    readonly message: string,
    readonly errors: FieldErrors = {},
  ) {}

  /**
   * Rethrows anything that is not an API error, and sends an expired session back to login.
   * `forbidden` is the message for members whose access level does not allow the write.
   */
  static from(error: unknown, forbidden: string): FormFailure {
    if (!(error instanceof ApiError)) {
      throw error;
    }

    if (error.isUnauthorized) {
      redirect('/login?expired=1');
    }

    if (error.isValidation) {
      const errors = Object.fromEntries(
        Object.entries(error.errors).map(([key, messages]) => [key, messages[0] ?? '']),
      );

      return new FormFailure(
        Object.keys(errors).length ? 'Some details need fixing.' : error.message,
        errors,
      );
    }

    if (error.isForbidden) {
      return new FormFailure(forbidden);
    }

    if (error.isNotFound) {
      return new FormFailure(error.message);
    }

    return new FormFailure('We could not save. Try again in a moment.');
  }

  state<V>(values: V): FormState<V> {
    return { status: 'error', message: this.message, errors: this.errors, values };
  }
}

/** Reads a trimmed text field, or null when it is empty. */
export function text(form: FormData, key: string): string | null {
  const value = String(form.get(key) ?? '').trim();

  return value === '' ? null : value;
}

/** Reads a comma-separated text field as a list of distinct, trimmed entries. */
export function listOf(form: FormData, key: string): string[] {
  const entries = String(form.get(key) ?? '')
    .split(',')
    .map((entry) => entry.trim())
    .filter(Boolean);

  return [...new Set(entries)];
}
