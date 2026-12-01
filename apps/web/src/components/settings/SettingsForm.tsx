'use client';

import type { ConfigurationValues } from '@agrobays/api-client';
import { buttonClasses, cn } from '@agrobays/ui/web';
import { CircleCheck, CircleAlert, Loader2, RotateCcw, Save } from 'lucide-react';
import { useActionState, useState } from 'react';
import { saveSettings, type SaveSettingsState } from '@/app/(app)/settings/actions';
import { SettingsCatalog, type SettingField } from './SettingsCatalog';

export function SettingsForm({
  groupId,
  values,
}: {
  groupId: string;
  values: ConfigurationValues;
}) {
  const initial: SaveSettingsState = {
    status: 'idle',
    message: null,
    errors: {},
    values,
    version: 0,
  };
  const [state, action, pending] = useActionState(saveSettings, initial);

  return (
    <FormBody
      key={state.version}
      groupId={groupId}
      state={state}
      action={action}
      pending={pending}
    />
  );
}

/** Remounted after each save so its fields and unsaved flag start from the saved values. */
function FormBody({
  groupId,
  state,
  action,
  pending,
}: {
  groupId: string;
  state: SaveSettingsState;
  action: (form: FormData) => void;
  pending: boolean;
}) {
  const [dirty, setDirty] = useState(state.status === 'error');
  const group = SettingsCatalog.find(groupId);
  const fields = group?.fields.filter((field) => field.key in state.values) ?? [];

  if (!fields.length) {
    return (
      <p className="m-0 rounded-2xl bg-subtle px-5 py-4 text-sm text-muted">
        The server has none of these settings yet. Run the API&apos;s migrations, then reload this
        page.
      </p>
    );
  }

  return (
    <form
      action={action}
      noValidate
      onChange={() => setDirty(true)}
      onReset={() => setDirty(false)}
      className="flex flex-col gap-4"
    >
      <input type="hidden" name="group" value={groupId} />

      {fields.map((field) => (
        <div key={field.key}>
          <input type="hidden" name="shown" value={field.key} />
          <Field
            field={field}
            value={state.values[field.key] ?? null}
            error={state.errors[field.key]}
          />
        </div>
      ))}

      <SaveBar state={state} dirty={dirty} pending={pending} />
    </form>
  );
}

function Field({
  field,
  value,
  error,
}: {
  field: SettingField;
  value: string | number | boolean | null;
  error?: string;
}) {
  const id = `setting-${field.key}`;

  if (field.kind === 'boolean') {
    return (
      <label
        htmlFor={id}
        className="flex cursor-pointer items-center justify-between gap-6 rounded-2xl bg-subtle px-5 py-4 transition-colors hover:bg-line-soft"
      >
        <span className="flex min-w-0 flex-col gap-1">
          <span className="text-[15px] font-bold text-ink">{field.label}</span>
          <span id={`${id}-help`} className="text-[13px] leading-normal text-muted">
            {field.help}
          </span>
          {error ? (
            <span className="text-[13px] font-semibold text-danger-ink">{error}</span>
          ) : null}
        </span>
        <span className="relative inline-flex shrink-0">
          <input
            id={id}
            name={field.key}
            type="checkbox"
            role="switch"
            defaultChecked={value === true}
            aria-describedby={`${id}-help`}
            className="peer sr-only"
          />
          <span
            aria-hidden="true"
            className={cn(
              'h-7 w-12 rounded-full bg-line transition-colors peer-checked:bg-forest',
              'peer-focus-visible:shadow-[0_0_0_3px_rgba(196,235,107,.7)]',
              'after:absolute after:top-1 after:left-1 after:size-5 after:rounded-full after:bg-white after:shadow-sm after:transition-transform',
              'peer-checked:after:translate-x-5 peer-checked:after:bg-lime',
            )}
          />
        </span>
      </label>
    );
  }

  return (
    <div className="flex flex-col gap-2 rounded-2xl bg-subtle px-5 py-4">
      <label htmlFor={id} className="text-[15px] font-bold text-ink">
        {field.label}
      </label>
      <span id={`${id}-help`} className="text-[13px] leading-normal text-muted">
        {field.help}
      </span>
      <div
        className={cn(
          'mt-1 flex h-12 max-w-md items-center gap-3 rounded-xl bg-surface px-4 transition-shadow',
          'focus-within:shadow-[0_0_0_3px_rgba(196,235,107,.6)]',
          error && 'shadow-[0_0_0_2px_rgba(161,42,32,.25)]',
        )}
      >
        <input
          id={id}
          name={field.key}
          type={field.kind === 'number' ? 'number' : field.kind}
          min={field.kind === 'number' ? field.min : undefined}
          max={field.kind === 'number' ? field.max : undefined}
          step={field.kind === 'number' ? (field.step ?? 1) : undefined}
          placeholder={field.kind === 'number' ? undefined : field.placeholder}
          defaultValue={value === null ? '' : String(value)}
          aria-invalid={Boolean(error)}
          aria-describedby={`${id}-help`}
          className="h-full min-w-0 flex-1 border-0 bg-transparent text-[15px] font-medium text-ink outline-none placeholder:text-label"
        />
        {field.kind === 'number' && field.unit ? (
          <span className="text-[13px] font-semibold text-muted">{field.unit}</span>
        ) : null}
      </div>
      {error ? <span className="text-[13px] font-semibold text-danger-ink">{error}</span> : null}
    </div>
  );
}

function SaveBar({
  state,
  dirty,
  pending,
}: {
  state: SaveSettingsState;
  dirty: boolean;
  pending: boolean;
}) {
  const failed = state.status === 'error';
  const status = failed
    ? state.message
    : dirty
      ? 'You have unsaved changes.'
      : state.status === 'saved'
        ? state.message
        : 'No changes yet.';

  return (
    <div className="sticky bottom-4 z-10 mt-2 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-forest py-3 pr-3 pl-5 text-white shadow-card">
      <p
        role="status"
        className={cn(
          'm-0 flex items-center gap-2 text-sm font-semibold',
          failed ? 'text-[#FFB4A8]' : 'text-[#C9D6CE]',
        )}
      >
        {failed ? <CircleAlert aria-hidden="true" size={18} /> : null}
        {!failed && !dirty && state.status === 'saved' ? (
          <CircleCheck aria-hidden="true" size={18} className="text-lime" />
        ) : null}
        {status}
      </p>
      <div className="flex items-center gap-2">
        <button
          type="reset"
          disabled={!dirty || pending}
          className={buttonClasses('primary', 'h-11 bg-white/[.08] px-4 hover:bg-white/[.14]')}
        >
          <RotateCcw aria-hidden="true" size={16} />
          Undo
        </button>
        <button
          type="submit"
          disabled={!dirty || pending}
          className={buttonClasses('lime', 'h-11 px-5')}
        >
          {pending ? (
            <Loader2 aria-hidden="true" size={16} className="animate-spin" />
          ) : (
            <Save aria-hidden="true" size={16} />
          )}
          {pending ? 'Saving' : 'Save changes'}
        </button>
      </div>
    </div>
  );
}
