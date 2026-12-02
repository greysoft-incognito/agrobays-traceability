'use client';

import type { DictionaryKey } from '@agrobays/api-client';
import { Chip } from '@agrobays/ui/web';
import { FolderTree, Hash, ListPlus, Save, Tag } from 'lucide-react';
import { Fragment, useActionState, useState } from 'react';
import { saveField, type FieldValues } from '@/app/(app)/workspace/actions';
import { CheckChips } from '@/components/forms/CheckChips';
import { FormAlert, SelectField, TextAreaField, TextField } from '@/components/forms/Field';
import { SubmitButton } from '@/components/forms/SubmitButton';
import type { FormState } from '@/lib/forms';
import { subjectLabels, valueTypeLabels } from '@/lib/labels';

const valueTypes = Object.entries(valueTypeLabels).map(([value, label]) => ({ value, label }));
const subjects = Object.entries(subjectLabels).map(([value, label]) => ({ value, label }));

export function FieldForm({ field, groups }: { field?: DictionaryKey; groups: string[] }) {
  const [state, action] = useActionState<FormState<FieldValues>, FormData>(saveField, {
    status: 'idle',
    message: null,
    errors: {},
    values: {
      key: field?.key ?? '',
      label: field?.label ?? '',
      group: field?.group ?? '',
      value_type: field?.value_type ?? '',
      unit: field?.unit ?? '',
      options: field?.options.join(', ') ?? '',
      new_options: '',
      subjects: field?.subjects ?? ['batch'],
      help: field?.help ?? '',
    },
  });
  const { values, errors } = state;
  const [valueType, setValueType] = useState(values.value_type);

  return (
    <form action={action} noValidate className="flex flex-col gap-6">
      {field ? <input type="hidden" name="existing" value={field.key} /> : null}
      {state.message ? <FormAlert>{state.message}</FormAlert> : null}

      {/* Remounts with the submitted values, since React resets uncontrolled fields after an action. */}
      <Fragment key={JSON.stringify(values)}>
        <div className="grid gap-5 sm:grid-cols-2">
          <TextField
            name="label"
            label="Label"
            autoComplete="off"
            placeholder="Storage humidity"
            help="What people see in the field app and on records."
            defaultValue={values.label}
            error={errors.label}
            icon={<Tag aria-hidden="true" size={18} />}
          />
          <TextField
            name="key"
            label="Key"
            autoComplete="off"
            placeholder="storage.humidity"
            help={field ? 'Keys never change.' : 'Lowercase, dotted. Profiles and exports read it.'}
            defaultValue={values.key}
            disabled={Boolean(field)}
            error={errors.key}
            icon={<Hash aria-hidden="true" size={18} />}
          />
          <TextField
            name="group"
            label="Group"
            optional
            autoComplete="off"
            list="field-groups"
            placeholder="storage"
            help="Fields in the same group sit together in forms."
            defaultValue={values.group}
            error={errors.group}
            icon={<FolderTree aria-hidden="true" size={18} />}
          />
          <datalist id="field-groups">
            {groups.map((group) => (
              <option key={group} value={group} />
            ))}
          </datalist>
          <SelectField
            name="value_type"
            label="Kind of value"
            placeholder="Choose"
            options={valueTypes}
            defaultValue={values.value_type}
            disabled={Boolean(field)}
            help={field ? 'Fixed once records use it.' : undefined}
            error={errors.value_type}
            onChange={(event) => setValueType(event.target.value)}
          />
          <TextField
            name="unit"
            label="Unit"
            optional
            autoComplete="off"
            placeholder="%"
            defaultValue={values.unit}
            error={errors.unit}
          />
        </div>

        {valueType === 'enum' && field ? (
          <div className="flex flex-col gap-3">
            <span className="text-[13px] font-semibold text-ink-soft">Choices</span>
            <div className="flex flex-wrap gap-2">
              {field.options.map((option) => (
                <Chip key={option}>{option}</Chip>
              ))}
            </div>
            <input type="hidden" name="options" value={field.options.join(', ')} />
            <TextField
              name="new_options"
              label="Add choices"
              optional
              autoComplete="off"
              placeholder="C, D"
              help="Separate with commas. Existing choices stay, since saved records use them."
              defaultValue={values.new_options}
              error={errors.options}
              icon={<ListPlus aria-hidden="true" size={18} />}
            />
          </div>
        ) : valueType === 'enum' ? (
          <TextField
            name="options"
            label="Choices"
            autoComplete="off"
            placeholder="dry, damp, wet"
            help="Separate with commas. Choices can be added later, never removed."
            defaultValue={values.options}
            error={errors.options}
            icon={<ListPlus aria-hidden="true" size={18} />}
          />
        ) : null}

        <CheckChips
          name="subjects"
          legend="Recorded on"
          options={subjects}
          defaultValue={values.subjects}
          disabled={Boolean(field)}
          help={field ? 'Fixed once records use it.' : undefined}
          error={errors.subjects}
        />

        <TextAreaField
          name="help"
          label="Help text"
          optional
          placeholder="How to measure it, or where to find it."
          defaultValue={values.help}
          error={errors.help}
        />
      </Fragment>

      <div className="flex justify-end">
        <SubmitButton
          pendingLabel="Saving"
          icon={<Save aria-hidden="true" size={18} className="text-lime" />}
        >
          {field ? 'Save field' : 'Add field'}
        </SubmitButton>
      </div>
    </form>
  );
}
