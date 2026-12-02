'use client';

import type { Site } from '@agrobays/api-client';
import { cn } from '@agrobays/ui/web';
import { IdCard, Phone, Plus, UserRoundPlus, X } from 'lucide-react';
import { useActionState, useState } from 'react';
import { registerActor, type ActorValues } from '@/app/(app)/registry/actions';
import { ChoiceCards } from '@/components/forms/ChoiceCards';
import { FormAlert, SelectField, TextField } from '@/components/forms/Field';
import { SubmitButton } from '@/components/forms/SubmitButton';
import type { FormState } from '@/lib/forms';
import { actorTypeChoices } from './choices';
import { roleLabels } from './labels';

const initial: FormState<ActorValues> = {
  status: 'idle',
  message: null,
  errors: {},
  values: { type: 'producer', roles: [], legal_name: '', phone: '', site_id: '', documents: [] },
};

export function RegisterActorForm({ sites }: { sites: Site[] }) {
  const [state, action] = useActionState(registerActor, initial);
  const { values, errors } = state;

  return (
    <form action={action} noValidate className="flex flex-col gap-7">
      {state.message ? <FormAlert>{state.message}</FormAlert> : null}

      <ChoiceCards
        name="type"
        legend="What they do"
        choices={actorTypeChoices}
        defaultValue={values.type}
        error={errors.type}
        columns="sm:grid-cols-2 xl:grid-cols-3"
      />

      <div className="grid gap-5 sm:grid-cols-2">
        <TextField
          name="legal_name"
          label="Legal or business name"
          help="Stored encrypted. Buyers and the public see a pseudonym instead."
          autoComplete="off"
          defaultValue={values.legal_name}
          error={errors.legal_name}
          icon={<IdCard aria-hidden="true" size={18} />}
        />
        <TextField
          name="phone"
          type="tel"
          label="Phone"
          optional
          autoComplete="off"
          placeholder="+234 803 000 0000"
          defaultValue={values.phone}
          error={errors.phone}
          icon={<Phone aria-hidden="true" size={18} />}
        />
        <SelectField
          name="site_id"
          label="Site"
          optional
          placeholder="No site yet"
          options={sites.map((site) => ({ value: site.id, label: `${site.name} · ${site.code}` }))}
          defaultValue={values.site_id}
          error={errors.site_id}
          help="Where they work. Add a site first if it is not listed."
        />
      </div>

      <fieldset className="m-0 flex flex-col gap-3 border-0 p-0">
        <legend className="mb-3 p-0 text-[13px] font-semibold text-ink-soft">
          Other roles <span className="font-medium text-label">Optional</span>
        </legend>
        <div className="flex flex-wrap gap-2">
          {actorTypeChoices.map((choice) => (
            <label key={choice.value} className="relative cursor-pointer">
              <input
                type="checkbox"
                name="roles"
                value={choice.value}
                defaultChecked={values.roles.includes(choice.value)}
                className="peer sr-only"
              />
              <span className="flex h-10 items-center rounded-full bg-subtle px-4 text-[13px] font-semibold text-ink-soft transition peer-checked:bg-forest peer-checked:text-white peer-focus-visible:shadow-[0_0_0_3px_rgba(196,235,107,.7)] hover:bg-line-soft">
                {roleLabels[choice.value]}
              </span>
            </label>
          ))}
        </div>
        {errors.roles ? (
          <span className="text-[13px] font-semibold text-danger-ink">{errors.roles}</span>
        ) : null}
      </fieldset>

      <Documents initial={values.documents} error={errors.documents} />

      <div className="flex justify-end">
        <SubmitButton
          pendingLabel="Registering"
          icon={<UserRoundPlus aria-hidden="true" size={18} className="text-lime" />}
        >
          Register actor
        </SubmitButton>
      </div>
    </form>
  );
}

/** ID document rows, up to the API's limit of ten. */
function Documents({
  initial,
  error,
}: {
  initial: { kind: string; number: string }[];
  error?: string;
}) {
  const [rows, setRows] = useState(() =>
    (initial.length ? initial : [{ kind: '', number: '' }]).map((row, index) => ({
      ...row,
      key: index,
    })),
  );

  return (
    <fieldset className="m-0 flex flex-col gap-3 border-0 p-0">
      <legend className="mb-3 p-0 text-[13px] font-semibold text-ink-soft">
        ID documents <span className="font-medium text-label">Optional</span>
      </legend>
      {rows.map((row, index) => (
        <div key={row.key} className="flex items-center gap-3">
          <div
            className={cn(
              'grid flex-1 gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]',
              error && 'rounded-2xl shadow-[0_0_0_2px_rgba(161,42,32,.25)]',
            )}
          >
            <input
              name="document_kind"
              aria-label={`Document ${index + 1} type`}
              placeholder="Type, e.g. NIN or CAC"
              defaultValue={row.kind}
              className="h-12 min-w-0 rounded-2xl border-0 bg-subtle px-4 text-[15px] font-medium text-ink outline-none placeholder:text-label focus:bg-surface focus:shadow-[0_0_0_3px_rgba(196,235,107,.6)]"
            />
            <input
              name="document_number"
              aria-label={`Document ${index + 1} number`}
              placeholder="Number"
              defaultValue={row.number}
              className="h-12 min-w-0 rounded-2xl border-0 bg-subtle px-4 font-mono text-[15px] text-ink outline-none placeholder:font-sans placeholder:text-label focus:bg-surface focus:shadow-[0_0_0_3px_rgba(196,235,107,.6)]"
            />
          </div>
          {rows.length > 1 ? (
            <button
              type="button"
              aria-label={`Remove document ${index + 1}`}
              onClick={() => setRows(rows.filter((other) => other.key !== row.key))}
              className="flex size-10 shrink-0 items-center justify-center rounded-xl text-muted hover:bg-danger-bg hover:text-danger-ink"
            >
              <X aria-hidden="true" size={16} />
            </button>
          ) : null}
        </div>
      ))}
      {error ? <span className="text-[13px] font-semibold text-danger-ink">{error}</span> : null}
      {rows.length < 10 ? (
        <button
          type="button"
          onClick={() =>
            setRows([
              ...rows,
              { kind: '', number: '', key: Math.max(...rows.map((r) => r.key)) + 1 },
            ])
          }
          className="flex w-fit items-center gap-1.5 rounded-xl px-2 py-1.5 text-sm font-semibold text-forest-soft hover:bg-subtle"
        >
          <Plus aria-hidden="true" size={16} />
          Add another document
        </button>
      ) : null}
    </fieldset>
  );
}
