'use client';

import type { ApiActor, Site, VerificationStatus } from '@agrobays/api-client';
import { cn } from '@agrobays/ui/web';
import { Save } from 'lucide-react';
import { useActionState } from 'react';
import { updateActor, type ActorSettingsValues } from '@/app/(app)/registry/actions';
import { FormAlert, SelectField } from '@/components/forms/Field';
import { SubmitButton } from '@/components/forms/SubmitButton';
import type { FormState } from '@/lib/forms';
import { actorTypeChoices } from './choices';
import { verificationLooks } from './labels';

const statuses = Object.entries(verificationLooks) as [
  VerificationStatus,
  (typeof verificationLooks)[VerificationStatus],
][];

const statusTones: Record<VerificationStatus, string> = {
  verified: 'peer-checked:bg-success-ink',
  unverified: 'peer-checked:bg-warning-ink',
  rejected: 'peer-checked:bg-danger-ink',
};

/** Roles, verification, site and public-name consent for one actor. */
export function ActorSettingsForm({ actor, sites }: { actor: ApiActor; sites: Site[] }) {
  const initial: FormState<ActorSettingsValues> = {
    status: 'idle',
    message: null,
    errors: {},
    values: {
      roles: actor.roles,
      verification_status: actor.verification_status,
      site_id: actor.site_id ?? '',
      discloses_name_publicly: actor.discloses_name_publicly,
    },
  };
  const [state, action] = useActionState(updateActor, initial);
  const { values, errors } = state;

  return (
    <form action={action} noValidate className="flex flex-col gap-6">
      <input type="hidden" name="actor" value={actor.id} />

      {state.message ? (
        <FormAlert tone={state.status === 'done' ? 'success' : 'error'}>{state.message}</FormAlert>
      ) : null}

      <fieldset className="m-0 flex flex-col gap-2 border-0 p-0">
        <legend className="mb-3 p-0 text-[13px] font-semibold text-ink-soft">Verification</legend>
        <div className="flex flex-wrap gap-2 rounded-2xl bg-subtle p-1.5">
          {statuses.map(([value, look]) => (
            <label key={value} className="relative flex-1 cursor-pointer">
              <input
                type="radio"
                name="verification_status"
                value={value}
                defaultChecked={values.verification_status === value}
                className="peer sr-only"
              />
              <span
                className={cn(
                  'flex h-10 items-center justify-center rounded-xl px-4 text-[13px] font-bold text-ink-soft transition',
                  'peer-checked:text-white peer-focus-visible:shadow-[0_0_0_3px_rgba(196,235,107,.7)] hover:bg-line-soft',
                  statusTones[value],
                )}
              >
                {look.label}
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset className="m-0 flex flex-col gap-2 border-0 p-0">
        <legend className="mb-3 p-0 text-[13px] font-semibold text-ink-soft">Roles</legend>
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
                {choice.label}
              </span>
            </label>
          ))}
        </div>
        {errors.roles ? (
          <span className="text-[13px] font-semibold text-danger-ink">{errors.roles}</span>
        ) : null}
      </fieldset>

      <SelectField
        name="site_id"
        label="Site"
        placeholder="No site"
        options={sites.map((site) => ({ value: site.id, label: `${site.name} · ${site.code}` }))}
        defaultValue={values.site_id}
        error={errors.site_id}
      />

      <label className="flex cursor-pointer items-center justify-between gap-6 rounded-2xl bg-subtle px-5 py-4 transition-colors hover:bg-line-soft">
        <span className="flex min-w-0 flex-col gap-1">
          <span className="text-[15px] font-bold text-ink">
            Show their name on public crate pages
          </span>
          <span className="text-[13px] leading-normal text-muted">
            Only with their consent. Otherwise shoppers see the area, not the farm.
          </span>
        </span>
        <span className="relative inline-flex shrink-0">
          <input
            type="checkbox"
            role="switch"
            name="discloses_name_publicly"
            defaultChecked={values.discloses_name_publicly}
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

      <div className="flex justify-end">
        <SubmitButton
          pendingLabel="Saving"
          icon={<Save aria-hidden="true" size={18} className="text-lime" />}
        >
          Save changes
        </SubmitButton>
      </div>
    </form>
  );
}
