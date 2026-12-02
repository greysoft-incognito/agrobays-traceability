'use client';

import type { Profile } from '@agrobays/api-client';
import { Plus } from 'lucide-react';
import { useActionState } from 'react';
import { enableProfile, type EnableProfileValues } from '@/app/(app)/admin/workspaces/actions';
import { FormAlert, SelectField } from '@/components/forms/Field';
import { SubmitButton } from '@/components/forms/SubmitButton';
import type { FormState } from '@/lib/forms';

export function EnableProfileForm({
  workspaceId,
  available,
}: {
  workspaceId: string;
  available: Profile[];
}) {
  const [state, action] = useActionState<FormState<EnableProfileValues>, FormData>(enableProfile, {
    status: 'idle',
    message: null,
    errors: {},
    values: { profile: '', active: false },
  });

  const alert = state.message ? (
    <FormAlert tone={state.status === 'done' ? 'success' : 'error'}>{state.message}</FormAlert>
  ) : null;

  if (!available.length) {
    return (
      <div className="flex flex-col gap-4">
        {alert}
        <p className="m-0 text-[13px] text-muted">Every published profile is enabled.</p>
      </div>
    );
  }

  return (
    <form action={action} noValidate className="flex flex-col gap-4">
      <input type="hidden" name="workspace" value={workspaceId} />
      {alert}
      <SelectField
        name="profile"
        label="Add a profile"
        placeholder="Choose a profile"
        options={available.map((profile) => ({ value: profile.slug, label: profile.name }))}
        defaultValue={state.values.profile}
        error={state.errors.profile}
      />
      <label className="flex cursor-pointer items-center gap-3 text-sm font-semibold text-ink-soft">
        <input type="checkbox" name="active" className="size-4 accent-forest" />
        Make it the default
      </label>
      <SubmitButton
        pendingLabel="Enabling"
        icon={<Plus aria-hidden="true" size={18} className="text-lime" />}
      >
        Enable profile
      </SubmitButton>
    </form>
  );
}
