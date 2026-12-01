'use client';

import {
  ArrowDownToLine,
  ArrowUpFromLine,
  Globe,
  MapPinned,
  Scale,
  Send,
  Store,
  Text,
} from 'lucide-react';
import { Fragment, useActionState } from 'react';
import { fileDocument, type FilingValues } from '@/app/(app)/submissions/actions';
import { ChoiceCards, type Choice } from '@/components/forms/ChoiceCards';
import { FormAlert, TextAreaField, TextField } from '@/components/forms/Field';
import { SubmitButton } from '@/components/forms/SubmitButton';
import { SwitchField } from '@/components/forms/SwitchField';
import type { FormState } from '@/lib/forms';
import { activityTypeLabels } from '@/lib/labels';

const activities: Choice[] = [
  {
    value: 'EXPORT',
    label: activityTypeLabels.EXPORT,
    detail: 'Leaves the EU. Give the exit country below.',
    icon: ArrowUpFromLine,
    tone: 'bg-lime text-forest',
  },
  {
    value: 'IMPORT',
    label: activityTypeLabels.IMPORT,
    detail: 'Enters the EU. Give the entry country below.',
    icon: ArrowDownToLine,
    tone: 'bg-info-bg text-info-ink',
  },
  {
    value: 'DOMESTIC',
    label: activityTypeLabels.DOMESTIC,
    detail: 'Made available within the EU without crossing a border.',
    icon: Store,
    tone: 'bg-warning-bg text-warning-ink',
  },
];

export function FilingForm({ documentId, authority }: { documentId: string; authority: string }) {
  const [state, action] = useActionState<FormState<FilingValues>, FormData>(fileDocument, {
    status: 'idle',
    message: null,
    errors: {},
    values: {
      activity_type: '',
      country_of_activity: '',
      border_cross_country: '',
      description_of_goods: '',
      net_weight_kg: '',
      geolocation_confidential: false,
      comment: '',
    },
  });
  const { values, errors } = state;

  return (
    <form action={action} noValidate className="flex flex-col gap-6">
      <input type="hidden" name="document" value={documentId} />
      {state.message ? <FormAlert>{state.message}</FormAlert> : null}

      {/* Remounts with the submitted values, since React resets uncontrolled fields after an action. */}
      <Fragment key={JSON.stringify(values)}>
        <ChoiceCards
          name="activity_type"
          legend="What is this shipment?"
          choices={activities}
          columns="md:grid-cols-3"
          defaultValue={values.activity_type}
          error={errors.activity_type}
        />

        <div className="grid gap-5 sm:grid-cols-2">
          <TextField
            name="border_cross_country"
            label="Border country"
            optional
            maxLength={2}
            autoComplete="off"
            placeholder="NL"
            help="Where it enters or leaves the EU."
            defaultValue={values.border_cross_country}
            error={errors.border_cross_country}
            className="uppercase"
            icon={<MapPinned aria-hidden="true" size={18} />}
          />
          <TextField
            name="country_of_activity"
            label="Member state of the activity"
            optional
            maxLength={2}
            autoComplete="off"
            placeholder="DE"
            help="The EU country where it is placed or exported from."
            defaultValue={values.country_of_activity}
            error={errors.country_of_activity}
            className="uppercase"
            icon={<Globe aria-hidden="true" size={18} />}
          />
          <TextField
            name="description_of_goods"
            label="Description of goods"
            optional
            maxLength={150}
            autoComplete="off"
            placeholder="Fermented dried cocoa beans"
            help="Defaults to the commodity name."
            defaultValue={values.description_of_goods}
            error={errors.description_of_goods}
            icon={<Text aria-hidden="true" size={18} />}
          />
          <TextField
            name="net_weight_kg"
            label="Net weight"
            optional
            type="number"
            min={0}
            step="0.001"
            inputMode="decimal"
            help="Only when the batch is not counted in kilograms or tonnes."
            defaultValue={values.net_weight_kg}
            error={errors.net_weight_kg}
            icon={<Scale aria-hidden="true" size={18} />}
            suffix={<span className="text-[13px] font-semibold">kg</span>}
          />
        </div>

        <SwitchField
          name="geolocation_confidential"
          label="Keep plot geolocation confidential"
          help="Leaves the plot geometry out of what other operators can see in the statement."
          defaultChecked={values.geolocation_confidential}
        />

        <TextAreaField
          name="comment"
          label="Comment"
          optional
          maxLength={2000}
          placeholder="Anything the authority should know about this statement."
          defaultValue={values.comment}
          error={errors.comment}
        />
      </Fragment>

      <div className="flex justify-end">
        <SubmitButton
          pendingLabel="Filing"
          icon={<Send aria-hidden="true" size={18} className="text-lime" />}
        >
          File with {authority}
        </SubmitButton>
      </div>
    </form>
  );
}
