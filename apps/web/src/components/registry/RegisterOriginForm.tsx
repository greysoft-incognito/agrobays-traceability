'use client';

import type { Site } from '@agrobays/api-client';
import { Crosshair, MapPin, MapPinned, Pentagon, Warehouse } from 'lucide-react';
import { useActionState, useState } from 'react';
import { registerOrigin, type OriginValues } from '@/app/(app)/registry/actions';
import { ChoiceCards } from '@/components/forms/ChoiceCards';
import { FormAlert, SelectField, TextField } from '@/components/forms/Field';
import { SubmitButton } from '@/components/forms/SubmitButton';
import type { FormState } from '@/lib/forms';
import { GeometryPicker } from './GeometryPicker';

const kinds = [
  {
    value: 'point',
    label: 'Farm point',
    detail: 'One GPS point for the farm',
    icon: MapPin,
    tone: 'bg-success-bg text-success-ink',
  },
  {
    value: 'polygon',
    label: 'Plot boundary',
    detail: 'The outline of a field or plot',
    icon: Pentagon,
    tone: 'bg-lime-soft text-forest-soft',
  },
  {
    value: 'facility',
    label: 'Facility',
    detail: 'A house, pen or barn at one point',
    icon: Warehouse,
    tone: 'bg-info-bg text-info-ink',
  },
];

const methods = [
  { value: 'map_drawn', label: 'Drawn on a map' },
  { value: 'gps', label: 'Read from a GPS device' },
  { value: 'imported', label: 'Imported from another system' },
];

export function RegisterOriginForm({
  actors,
  sites,
  actorId,
  styleUrl,
}: {
  /** Producers to choose from, as select options. */
  actors: { value: string; label: string }[];
  sites: Site[];
  actorId: string;
  styleUrl: string;
}) {
  const initial: FormState<OriginValues> = {
    status: 'idle',
    message: null,
    errors: {},
    values: {
      actor_id: actorId,
      site_id: '',
      name: '',
      kind: 'point',
      capture_method: 'map_drawn',
      accuracy_m: '',
    },
  };
  const [state, action] = useActionState(registerOrigin, initial);
  const { values, errors } = state;
  const [kind, setKind] = useState(values.kind);

  return (
    <form action={action} noValidate className="flex flex-col gap-7">
      {state.message ? <FormAlert>{state.message}</FormAlert> : null}

      <div className="grid gap-5 sm:grid-cols-2">
        <SelectField
          name="actor_id"
          label="Actor"
          placeholder="Choose the producer"
          options={actors}
          defaultValue={values.actor_id}
          error={errors.actor_id}
        />
        <TextField
          name="name"
          label="Name"
          placeholder="North pen, or Plot 3"
          autoComplete="off"
          defaultValue={values.name}
          error={errors.name}
          icon={<MapPinned aria-hidden="true" size={18} />}
        />
        <SelectField
          name="site_id"
          label="Site"
          optional
          placeholder="No site"
          options={sites.map((site) => ({ value: site.id, label: `${site.name} · ${site.code}` }))}
          defaultValue={values.site_id}
          error={errors.site_id}
        />
      </div>

      <div
        onChange={(event) => {
          const target = event.target as HTMLInputElement;

          if (target.name === 'kind') {
            setKind(target.value);
          }
        }}
      >
        <ChoiceCards
          name="kind"
          legend="What you are mapping"
          choices={kinds}
          defaultValue={values.kind}
          error={errors.kind}
          columns="sm:grid-cols-3"
        />
      </div>

      <GeometryPicker
        key={kind === 'polygon' ? 'polygon' : 'point'}
        shape={kind === 'polygon' ? 'polygon' : 'point'}
        styleUrl={styleUrl}
        error={errors.geometry}
      />

      <div className="grid gap-5 sm:grid-cols-2">
        <SelectField
          name="capture_method"
          label="How the location was taken"
          options={methods}
          defaultValue={values.capture_method}
          error={errors.capture_method}
        />
        <TextField
          name="accuracy_m"
          type="number"
          min={0}
          step="any"
          label="Accuracy"
          optional
          help="From the GPS reading. Readings within 20 m count as high precision."
          defaultValue={values.accuracy_m}
          error={errors.accuracy_m}
          icon={<Crosshair aria-hidden="true" size={18} />}
          suffix={<span className="text-[13px] font-semibold text-muted">m</span>}
        />
      </div>

      <div className="flex justify-end">
        <SubmitButton
          pendingLabel="Registering"
          icon={<MapPin aria-hidden="true" size={18} className="text-lime" />}
        >
          Register origin
        </SubmitButton>
      </div>
    </form>
  );
}
