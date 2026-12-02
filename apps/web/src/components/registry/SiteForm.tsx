'use client';

import { MapPinPlus, MapPinned } from 'lucide-react';
import { useActionState } from 'react';
import { createSite, type SiteValues } from '@/app/(app)/registry/actions';
import { ChoiceCards } from '@/components/forms/ChoiceCards';
import { FormAlert, TextField } from '@/components/forms/Field';
import { SubmitButton } from '@/components/forms/SubmitButton';
import type { FormState } from '@/lib/forms';
import { siteKindChoices } from './choices';

const initial: FormState<SiteValues> = {
  status: 'idle',
  message: null,
  errors: {},
  values: { name: '', kind: 'farm' },
};

export function SiteForm() {
  const [state, action] = useActionState(createSite, initial);

  return (
    <form action={action} noValidate className="flex flex-col gap-7">
      {state.message ? <FormAlert>{state.message}</FormAlert> : null}

      <TextField
        name="name"
        label="Name"
        placeholder="Barnawa collection point"
        autoComplete="off"
        defaultValue={state.values.name}
        error={state.errors.name}
        icon={<MapPinned aria-hidden="true" size={18} />}
      />

      <ChoiceCards
        name="kind"
        legend="Kind of place"
        choices={siteKindChoices}
        defaultValue={state.values.kind}
        error={state.errors.kind}
        columns="sm:grid-cols-2 xl:grid-cols-3"
      />

      <div className="flex justify-end">
        <SubmitButton
          pendingLabel="Adding"
          icon={<MapPinPlus aria-hidden="true" size={18} className="text-lime" />}
        >
          Add site
        </SubmitButton>
      </div>
    </form>
  );
}
