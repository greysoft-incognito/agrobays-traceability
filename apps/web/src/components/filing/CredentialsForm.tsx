'use client';

import type { SubmissionPathway } from '@agrobays/api-client';
import { IdCard, KeyRound, Save, User } from 'lucide-react';
import { Fragment, useActionState } from 'react';
import { saveFilingCredentials, type CredentialValues } from '@/app/(app)/submissions/actions';
import { FormAlert, SelectField, TextField } from '@/components/forms/Field';
import { SubmitButton } from '@/components/forms/SubmitButton';
import type { FormState } from '@/lib/forms';
import { environmentLabels } from '@/lib/labels';

export function CredentialsForm({ pathway }: { pathway: SubmissionPathway }) {
  const [state, action] = useActionState<FormState<CredentialValues>, FormData>(
    saveFilingCredentials,
    {
      status: 'idle',
      message: null,
      errors: {},
      values: {
        environment: pathway.environment ?? pathway.environments[0] ?? '',
        username: '',
        client_id: '',
      },
    },
  );
  const { values, errors } = state;

  return (
    <form action={action} noValidate autoComplete="off" className="flex flex-col gap-6">
      <input type="hidden" name="pathway" value={pathway.pathway} />
      {state.message ? <FormAlert>{state.message}</FormAlert> : null}

      {/* Remounts with the submitted values, since React resets uncontrolled fields after an action. */}
      <Fragment key={JSON.stringify(values)}>
        <SelectField
          name="environment"
          label="Environment"
          options={pathway.environments.map((environment) => ({
            value: environment,
            label: environmentLabels[environment] ?? environment,
          }))}
          defaultValue={values.environment}
          help="Test the whole flow in acceptance before filing to production."
          error={errors.environment}
        />
        <div className="grid gap-5 sm:grid-cols-2">
          <TextField
            name="username"
            label="EU Login username"
            placeholder="n00abc12"
            defaultValue={values.username}
            error={errors.username}
            icon={<User aria-hidden="true" size={18} />}
          />
          <TextField
            name="client_id"
            label="Web service client id"
            optional
            placeholder="eudr-test"
            help="Leave empty to use eudr-test in acceptance and eudr-repository in production."
            defaultValue={values.client_id}
            error={errors.client_id}
            icon={<IdCard aria-hidden="true" size={18} />}
          />
        </div>
        <TextField
          name="authentication_key"
          label="Authentication key"
          type="password"
          autoComplete="new-password"
          help="From Web Services Access in the TRACES profile. It is stored encrypted and never shown again."
          error={errors.authentication_key}
          icon={<KeyRound aria-hidden="true" size={18} />}
        />
      </Fragment>

      <div className="flex justify-end">
        <SubmitButton
          pendingLabel="Saving"
          icon={<Save aria-hidden="true" size={18} className="text-lime" />}
        >
          Save credentials
        </SubmitButton>
      </div>
    </form>
  );
}
