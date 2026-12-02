'use client';

import type { Profile, Workspace } from '@agrobays/api-client';
import { Building2, CirclePause, CirclePlay, Save } from 'lucide-react';
import { useActionState } from 'react';
import {
  updateWorkspace,
  type WorkspaceSettingsValues,
} from '@/app/(app)/admin/workspaces/actions';
import { ChoiceCards, type Choice } from '@/components/forms/ChoiceCards';
import { FormAlert, SelectField, TextField } from '@/components/forms/Field';
import { SubmitButton } from '@/components/forms/SubmitButton';
import { SwitchField } from '@/components/forms/SwitchField';
import type { FormState } from '@/lib/forms';

const statuses: Choice[] = [
  {
    value: 'active',
    label: 'Active',
    detail: 'Members sign in and the field app syncs.',
    icon: CirclePlay,
    tone: 'bg-success-bg text-success-ink',
  },
  {
    value: 'suspended',
    label: 'Suspended',
    detail: 'Members cannot open it. Records are kept.',
    icon: CirclePause,
    tone: 'bg-warning-bg text-warning-ink',
  },
];

export function WorkspaceSettingsForm({
  workspace,
  profiles,
}: {
  workspace: Workspace;
  profiles: Profile[];
}) {
  const [state, action] = useActionState<FormState<WorkspaceSettingsValues>, FormData>(
    updateWorkspace,
    {
      status: 'idle',
      message: null,
      errors: {},
      values: {
        name: workspace.name,
        status: workspace.status,
        active_profile: workspace.active_profile ?? '',
        public_lookup: workspace.public_lookup,
      },
    },
  );
  const { values, errors } = state;
  const enabled = profiles.filter((profile) => workspace.enabled_profiles.includes(profile.slug));

  return (
    <form action={action} noValidate className="flex flex-col gap-6">
      <input type="hidden" name="workspace" value={workspace.id} />
      {state.message ? (
        <FormAlert tone={state.status === 'done' ? 'success' : 'error'}>{state.message}</FormAlert>
      ) : null}

      <TextField
        name="name"
        label="Name"
        autoComplete="off"
        defaultValue={values.name}
        error={errors.name}
        icon={<Building2 aria-hidden="true" size={18} />}
      />

      <ChoiceCards
        name="status"
        legend="Status"
        choices={statuses}
        defaultValue={values.status}
        error={errors.status}
      />

      <SelectField
        name="active_profile"
        label="Checked against by default"
        options={enabled.map((profile) => ({ value: profile.slug, label: profile.name }))}
        defaultValue={values.active_profile}
        error={errors.active_profile}
      />

      <SwitchField
        name="public_lookup"
        label="Public crate lookup"
        help="Let shoppers trace this client’s crates from the storefront without signing in."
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
