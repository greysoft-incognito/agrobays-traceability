'use client';

import { cn } from '@agrobays/ui/web';
import { PencilLine } from 'lucide-react';
import { useActionState } from 'react';
import { correctEvent, type CorrectionState } from '@/app/(app)/review/actions';
import { FormAlert, TextAreaField, TextField } from '@/components/forms/Field';
import { SubmitButton } from '@/components/forms/SubmitButton';
import { PayloadEditor, type PayloadField } from '@/lib/payload';

const initial: CorrectionState = { message: null, errors: {}, values: {} };

/** Edits the flagged event's values and records them as a correction with a reason. */
export function CorrectionForm({ eventId, fields }: { eventId: string; fields: PayloadField[] }) {
  const [state, action] = useActionState(correctEvent, initial);
  const groups = new Map<string, PayloadField[]>();

  for (const field of fields) {
    groups.set(field.group, [...(groups.get(field.group) ?? []), field]);
  }

  const known = new Set(['reason', ...fields.map((field) => field.path)]);
  const other = Object.entries(state.errors).filter(([key]) => !known.has(key));

  const valueOf = (field: PayloadField) => {
    const typed = state.values[PayloadEditor.inputName(field.path)];

    return typed ?? (field.value === null ? '' : String(field.value));
  };

  return (
    <form action={action} noValidate className="flex flex-col gap-6">
      <input type="hidden" name="event" value={eventId} />

      {state.message ? (
        <FormAlert>
          {state.message}
          {other.length ? (
            <span className="mt-1 block font-medium">
              {other.map(([key, message]) => (
                <span key={key} className="block">
                  {message}
                </span>
              ))}
            </span>
          ) : null}
        </FormAlert>
      ) : null}

      {[...groups].map(([group, items]) => (
        <fieldset key={group || 'top'} className="m-0 flex min-w-0 flex-col gap-3 border-0 p-0">
          {group ? (
            <legend className="mb-3 p-0 text-xs font-bold tracking-[0.08em] text-label uppercase">
              {group}
            </legend>
          ) : null}
          <div className="grid gap-4 sm:grid-cols-2">
            {items.map((field) =>
              field.kind === 'boolean' ? (
                <label
                  key={field.path}
                  className="flex min-h-12 cursor-pointer items-center gap-3 rounded-2xl bg-subtle px-4 text-[15px] font-medium"
                >
                  <input
                    type="checkbox"
                    name={PayloadEditor.inputName(field.path)}
                    defaultChecked={
                      state.values[PayloadEditor.inputName(field.path)] !== undefined ||
                      field.value === true
                    }
                    className="size-4 accent-forest"
                  />
                  {field.label}
                </label>
              ) : (
                <TextField
                  key={field.path}
                  name={PayloadEditor.inputName(field.path)}
                  label={field.label}
                  type={field.kind === 'number' ? 'number' : 'text'}
                  step={field.kind === 'number' ? 'any' : undefined}
                  inputMode={field.kind === 'number' ? 'decimal' : undefined}
                  defaultValue={valueOf(field)}
                  error={state.errors[field.path]}
                  className={cn(field.kind === 'number' && 'font-mono')}
                />
              ),
            )}
          </div>
        </fieldset>
      ))}

      <TextAreaField
        name="reason"
        label="Reason for the correction"
        placeholder="For example: counted 40 crates, the slip said 38"
        help="Kept with the correction on the record. Anyone who reads this batch's history sees it."
        defaultValue={state.values.reason ?? ''}
        error={state.errors.reason}
        maxLength={255}
        rows={3}
      />

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-forest py-3 pr-3 pl-5 text-white">
        <p className="m-0 text-sm text-[#C9D6CE]">
          The original stays on record, marked as replaced.
        </p>
        <SubmitButton
          variant="lime"
          pendingLabel="Recording"
          icon={<PencilLine aria-hidden="true" size={18} />}
          className="h-11"
        >
          Record correction
        </SubmitButton>
      </div>
    </form>
  );
}
