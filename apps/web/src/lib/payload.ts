import type { CapturedEvent, EventPayload } from '@agrobays/api-client';

type Scalar = string | number | boolean | null;

export type PayloadField = {
  /** Dotted path into the payload, e.g. `inputs.0.quantity.quantity`. */
  path: string;
  /** Heading the field is shown under, e.g. "Inputs 1". Empty for top-level values. */
  group: string;
  label: string;
  kind: 'number' | 'text' | 'boolean';
  value: Scalar;
};

const FIELD_PREFIX = 'payload:';

/**
 * Turns an event payload into flat, editable fields and builds the corrected payload back from a
 * submitted form. Values keep their original types; list items can be edited but not added.
 */
export class PayloadEditor {
  constructor(private readonly payload: EventPayload) {}

  /** The payload a correction replaces: a correction's own corrected payload, or the event's. */
  static forEvent(event: Pick<CapturedEvent, 'type' | 'payload'>): PayloadEditor {
    const payload = event.payload ?? {};

    return new PayloadEditor(
      event.type === 'entry.corrected'
        ? ((payload.corrected_payload as EventPayload) ?? {})
        : payload,
    );
  }

  /** The event type the correction stands in for. */
  static correctedType(event: Pick<CapturedEvent, 'type' | 'payload'>): string {
    return event.type === 'entry.corrected'
      ? String(event.payload?.corrected_type ?? event.type)
      : event.type;
  }

  static inputName(path: string): string {
    return `${FIELD_PREFIX}${path}`;
  }

  fields(): PayloadField[] {
    return this.walk(this.payload, []);
  }

  /** A copy of the payload with each field set from the form, plus errors for unreadable numbers. */
  apply(form: FormData): {
    payload: EventPayload;
    errors: Record<string, string>;
    changed: boolean;
  } {
    const payload = structuredClone(this.payload);
    const errors: Record<string, string> = {};
    let changed = false;

    for (const field of this.fields()) {
      const raw = form.get(PayloadEditor.inputName(field.path));
      let next: Scalar;

      if (field.kind === 'boolean') {
        next = raw !== null;
      } else if (field.kind === 'number') {
        const text = String(raw ?? '').trim();
        next = text === '' ? null : Number(text);

        if (next === null || Number.isNaN(next)) {
          errors[field.path] = 'Enter a number.';
          continue;
        }
      } else {
        const text = String(raw ?? '').trim();
        next = text === '' && field.value === null ? null : text;
      }

      if (next !== field.value) {
        changed = true;
        this.set(payload, field.path, next);
      }
    }

    return { payload, errors, changed };
  }

  private walk(value: unknown, path: string[]): PayloadField[] {
    if (Array.isArray(value)) {
      return value.flatMap((item, index) => this.walk(item, [...path, String(index)]));
    }

    if (value !== null && typeof value === 'object') {
      return Object.entries(value).flatMap(([key, item]) => this.walk(item, [...path, key]));
    }

    if (!path.length) {
      return [];
    }

    return [
      {
        path: path.join('.'),
        group: this.groupOf(path),
        label: this.labelOf(path),
        kind:
          typeof value === 'number' ? 'number' : typeof value === 'boolean' ? 'boolean' : 'text',
        value: value as Scalar,
      },
    ];
  }

  /** Parent segments, with list indexes counted from 1 and a `quantity` wrapper left out. */
  private groupOf(path: string[]): string {
    const parents = path.slice(0, -1);

    if (parents.at(-1) === 'quantity' && !/^\d+$/.test(path.at(-1)!)) {
      parents.pop();
    }

    return parents
      .map((segment, index) => {
        if (/^\d+$/.test(segment)) {
          return String(Number(segment) + 1);
        }

        const item = /^\d+$/.test(parents[index + 1] ?? '');

        return this.words(item ? segment.replace(/s$/, '') : segment);
      })
      .join(' ');
  }

  private labelOf(path: string[]): string {
    const last = path.at(-1)!;

    if (/^\d+$/.test(last)) {
      return `Item ${Number(last) + 1}`;
    }

    return this.words(last);
  }

  private words(segment: string): string {
    const text = segment.replace(/_/g, ' ');

    return text.charAt(0).toUpperCase() + text.slice(1);
  }

  private set(target: EventPayload, path: string, value: Scalar): void {
    const keys = path.split('.');
    let node = target as Record<string, unknown>;

    for (const key of keys.slice(0, -1)) {
      node = node[key] as Record<string, unknown>;
    }

    node[keys.at(-1)!] = value;
  }
}
