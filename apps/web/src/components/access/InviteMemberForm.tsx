'use client';

import { Mail, Phone, UserPlus, UserRound } from 'lucide-react';
import { useActionState } from 'react';
import { inviteMember, type InviteValues } from '@/app/(app)/access/actions';
import { ChoiceCards } from '@/components/forms/ChoiceCards';
import { FormAlert, TextField } from '@/components/forms/Field';
import { SubmitButton } from '@/components/forms/SubmitButton';
import type { FormState } from '@/lib/forms';
import { accessLevels } from './accessLevels';

const initial: FormState<InviteValues> = {
  status: 'idle',
  message: null,
  errors: {},
  values: { firstname: '', lastname: '', email: '', phone: '', access_level: 'producer' },
};

export function InviteMemberForm() {
  const [state, action] = useActionState(inviteMember, initial);
  const { values, errors } = state;

  return (
    <form action={action} noValidate className="flex flex-col gap-6">
      {state.message ? <FormAlert>{state.message}</FormAlert> : null}

      <div className="grid gap-5 sm:grid-cols-2">
        <TextField
          name="firstname"
          label="First name"
          autoComplete="off"
          defaultValue={values.firstname}
          error={errors.firstname}
          icon={<UserRound aria-hidden="true" size={18} />}
        />
        <TextField
          name="lastname"
          label="Last name"
          optional
          autoComplete="off"
          defaultValue={values.lastname}
          error={errors.lastname}
        />
        <TextField
          name="email"
          type="email"
          label="Email"
          autoComplete="off"
          placeholder="name@company.com"
          defaultValue={values.email}
          error={errors.email}
          icon={<Mail aria-hidden="true" size={18} />}
        />
        <TextField
          name="phone"
          type="tel"
          label="Phone"
          autoComplete="off"
          placeholder="+234 803 000 0000"
          help="Email or phone, at least one."
          defaultValue={values.phone}
          error={errors.phone}
          icon={<Phone aria-hidden="true" size={18} />}
        />
      </div>

      <ChoiceCards
        name="access_level"
        legend="What they can see"
        choices={accessLevels}
        defaultValue={values.access_level}
        error={errors.access_level}
      />

      <div className="flex justify-end">
        <SubmitButton
          pendingLabel="Adding"
          icon={<UserPlus aria-hidden="true" size={18} className="text-lime" />}
        >
          Add to workspace
        </SubmitButton>
      </div>
    </form>
  );
}
