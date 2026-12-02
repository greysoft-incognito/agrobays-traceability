'use client';

import type { ContentTemplate, TemplateField } from '@agrobays/api-client';
import { Chip, cn } from '@agrobays/ui/web';
import { RotateCcw, Save } from 'lucide-react';
import { useActionState, useState } from 'react';
import { saveTemplate, type TemplateValues } from '@/app/(app)/admin/templates/actions';
import { FormAlert, TextAreaField, TextField } from '@/components/forms/Field';
import { SubmitButton } from '@/components/forms/SubmitButton';
import type { FormState } from '@/lib/forms';

/** The template's text fields, each showing its default and a way back to it. */
export function TemplateForm({ template }: { template: ContentTemplate }) {
  const texts = template.fields.filter((field) => field.kind === 'text');
  const [state, action] = useActionState<FormState<TemplateValues>, FormData>(saveTemplate, {
    status: 'idle',
    message: null,
    errors: {},
    values: Object.fromEntries(texts.map((field) => [field.name, field.value ?? ''])),
  });
  const [values, setValues] = useState(state.values);

  return (
    <form action={action} noValidate className="flex flex-col gap-5">
      <input type="hidden" name="template" value={template.key} />
      {state.message ? (
        <FormAlert tone={state.status === 'done' ? 'success' : 'error'}>{state.message}</FormAlert>
      ) : null}

      {texts.map((field) => (
        <TextRow
          key={field.name}
          field={field}
          value={values[field.name] ?? ''}
          error={state.errors[field.name]}
          onChange={(value) => setValues((current) => ({ ...current, [field.name]: value }))}
        />
      ))}

      <div className="flex justify-end">
        <SubmitButton
          pendingLabel="Saving"
          icon={<Save aria-hidden="true" size={18} className="text-lime" />}
        >
          Save template
        </SubmitButton>
      </div>
    </form>
  );
}

function TextRow({
  field,
  value,
  error,
  onChange,
}: {
  field: TemplateField;
  value: string;
  error?: string;
  onChange: (value: string) => void;
}) {
  const changed = value !== (field.default ?? '');
  const long = (field.max ?? 0) > 120;
  const shared = {
    name: field.name,
    label: field.label,
    value,
    maxLength: field.max ?? undefined,
    error,
    onChange: (event: { target: { value: string } }) => onChange(event.target.value),
  };

  return (
    <div className="flex flex-col gap-2 rounded-2xl bg-canvas p-4">
      {long ? (
        <TextAreaField {...shared} rows={3} className="min-h-20" />
      ) : (
        <TextField {...shared} />
      )}
      <div className="flex flex-wrap items-center justify-between gap-2 text-[13px]">
        <span className="flex items-center gap-2">
          {changed ? <Chip tone="lime">Replaced</Chip> : <Chip>Default</Chip>}
          {field.max ? (
            <span
              className={cn(
                'tabular-nums',
                value.length > field.max ? 'text-danger-ink' : 'text-muted',
              )}
            >
              {value.length} / {field.max}
            </span>
          ) : null}
        </span>
        {changed ? (
          <button
            type="button"
            onClick={() => onChange(field.default ?? '')}
            className="flex items-center gap-1.5 font-semibold text-forest-soft hover:text-forest"
          >
            <RotateCcw aria-hidden="true" size={14} />
            Use default
          </button>
        ) : null}
      </div>
      {changed && field.default ? (
        <p className="m-0 text-[13px] leading-snug text-muted">
          Default: <span className="text-ink-soft">{field.default}</span>
        </p>
      ) : null}
    </div>
  );
}
