'use client';

import type { Profile, Workspace } from '@agrobays/api-client';
import { Building2, Save } from 'lucide-react';
import { useActionState } from 'react';
import { saveWorkspace, type WorkspaceValues } from '@/app/(app)/workspace/actions';
import { FormAlert, SelectField, TextField } from '@/components/forms/Field';
import { SubmitButton } from '@/components/forms/SubmitButton';
import { SwitchField } from '@/components/forms/SwitchField';
import type { FormState } from '@/lib/forms';

export function WorkspaceForm({
  workspace,
  profiles,
}: {
  workspace: Workspace;
  profiles: Profile[];
}) {
  const [state, action] = useActionState<FormState<WorkspaceValues>, FormData>(saveWorkspace, {
    status: 'idle',
    message: null,
    errors: {},
    values: {
      name: workspace.name,
      active_profile: workspace.active_profile ?? '',
      public_lookup: workspace.public_lookup,
    },
  });
  const { values, errors } = state;

  return (
    <form action={action} noValidate className="flex flex-col gap-6">
      {state.message ? (
        <FormAlert tone={state.status === 'done' ? 'success' : 'error'}>{state.message}</FormAlert>
      ) : null}

      <TextField
        name="name"
        label="Workspace name"
        autoComplete="off"
        defaultValue={values.name}
        error={errors.name}
        icon={<Building2 aria-hidden="true" size={18} />}
      />

      <SelectField
        name="active_profile"
        label="Checked against by default"
        help="Validation and certificates use this profile unless someone picks another."
        options={profiles
          .filter((profile) => workspace.enabled_profiles.includes(profile.slug))
          .map((profile) => ({ value: profile.slug, label: profile.name }))}
        defaultValue={values.active_profile}
        error={errors.active_profile}
      />

      <SwitchField
        name="public_lookup"
        label="Public crate lookup"
        help="Let shoppers trace your crates from the storefront without signing in. Producer identities stay private."
        defaultChecked={values.public_lookup}
      />

      <div className="flex justify-end">
        <SubmitButton
          pendingLabel="Saving"
          icon={<Save aria-hidden="true" size={18} className="text-lime" />}
        >
          Save workspace
        </SubmitButton>
      </div>
    </form>
  );
}
