'use client';

import type { DictionaryKey, FactSubject } from '@agrobays/api-client';
import { Plus } from 'lucide-react';
import { useActionState, useState } from 'react';
import { recordFact, type FactValues } from '@/app/(app)/registry/actions';
import { FormAlert, SelectField, TextField } from '@/components/forms/Field';
import { FileField } from '@/components/forms/FileField';
import { SubmitButton } from '@/components/forms/SubmitButton';
import type { FormState } from '@/lib/forms';

const initial: FormState<FactValues> = {
  status: 'idle',
  message: null,
  errors: {},
  values: { key: '', value: '' },
};

/** Records one data dictionary fact; the value control follows the chosen key's type. */
export function FactForm({
  subjectType,
  subjectId,
  keys,
}: {
  subjectType: FactSubject;
  subjectId: string;
  keys: DictionaryKey[];
}) {
  const [state, action] = useActionState(recordFact, initial);

  return (
    <FactFields
      key={state.status === 'done' ? state.message : 'form'}
      state={state}
      action={action}
      subjectType={subjectType}
      subjectId={subjectId}
      keys={keys}
    />
  );
}

/** Remounted after each save so the form starts empty. */
function FactFields({
  state,
  action,
  subjectType,
  subjectId,
  keys,
}: {
  state: FormState<FactValues>;
  action: (form: FormData) => void;
  subjectType: FactSubject;
  subjectId: string;
  keys: DictionaryKey[];
}) {
  const [chosen, setChosen] = useState(state.values.key);
  const entry = keys.find((key) => key.key === chosen);

  return (
    <form action={action} noValidate className="flex flex-col gap-4">
      <input type="hidden" name="subject_type" value={subjectType} />
      <input type="hidden" name="subject_id" value={subjectId} />
      <input type="hidden" name="value_type" value={entry?.value_type ?? ''} />

      {state.message ? (
        <FormAlert tone={state.status === 'done' ? 'success' : 'error'}>{state.message}</FormAlert>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2">
        <SelectField
          name="key"
          label="What you are recording"
          placeholder="Choose a field"
          options={keys.map((key) => ({ value: key.key, label: key.label }))}
          value={chosen}
          onChange={(event) => setChosen(event.target.value)}
          error={state.errors.key}
        />
        <ValueInput entry={entry} value={state.values.value} error={state.errors.value} />
      </div>

      <FileField
        name="evidence"
        label="Evidence"
        accept="image/jpeg,image/png,image/webp,image/heic,application/pdf"
        help="A photo or document that backs this value, such as a certificate or a site photo."
        error={state.errors.evidence}
      />

      <div className="flex justify-end">
        <SubmitButton
          variant="lime"
          pendingLabel="Recording"
          icon={<Plus aria-hidden="true" size={18} />}
          className="h-11"
        >
          Record fact
        </SubmitButton>
      </div>
    </form>
  );
}

function ValueInput({
  entry,
  value,
  error,
}: {
  entry: DictionaryKey | undefined;
  value: string;
  error?: string;
}) {
  const help = entry?.help ?? undefined;

  if (entry?.value_type === 'enum') {
    return (
      <SelectField
        key={entry.key}
        name="value"
        label="Value"
        placeholder="Choose"
        options={entry.options.map((option) => ({ value: option, label: option }))}
        defaultValue={value}
        error={error}
        help={help}
      />
    );
  }

  if (entry?.value_type === 'boolean') {
    return (
      <label className="flex min-h-12 cursor-pointer items-center gap-3 self-end rounded-2xl bg-subtle px-4 text-[15px] font-medium">
        <input
          type="checkbox"
          name="value"
          defaultChecked={value === 'true'}
          className="size-4 accent-forest"
        />
        Yes
      </label>
    );
  }

  const numeric = entry?.value_type === 'number' || entry?.value_type === 'integer';

  return (
    <TextField
      key={entry?.key ?? 'none'}
      name="value"
      label="Value"
      type={entry?.value_type === 'date' ? 'date' : numeric ? 'number' : 'text'}
      step={entry?.value_type === 'integer' ? 1 : numeric ? 'any' : undefined}
      disabled={!entry}
      defaultValue={value}
      error={error}
      help={help}
      suffix={
        entry?.unit ? (
          <span className="text-[13px] font-semibold text-muted">{entry.unit}</span>
        ) : null
      }
    />
  );
}
