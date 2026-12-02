'use client';

import type { Commodity } from '@agrobays/api-client';
import { Hash, Package, Ruler, Save, Tags } from 'lucide-react';
import { Fragment, useActionState } from 'react';
import { saveCommodity, type CommodityValues } from '@/app/(app)/workspace/actions';
import { CheckChips } from '@/components/forms/CheckChips';
import { FormAlert, TextField } from '@/components/forms/Field';
import { SubmitButton } from '@/components/forms/SubmitButton';
import type { FormState } from '@/lib/forms';
import { stageLabels } from '@/lib/labels';

const stages = Object.entries(stageLabels).map(([value, label]) => ({ value, label }));

export function CommodityForm({ commodity }: { commodity?: Commodity }) {
  const [state, action] = useActionState<FormState<CommodityValues>, FormData>(saveCommodity, {
    status: 'idle',
    message: null,
    errors: {},
    values: {
      key: commodity?.key ?? '',
      name: commodity?.name ?? '',
      unit: commodity?.unit ?? '',
      pieces_per_unit: commodity?.pieces_per_unit ? String(commodity.pieces_per_unit) : '',
      piece_name: commodity?.piece_name ?? '',
      grades: commodity?.grades.join(', ') ?? '',
      stages: commodity?.stages ?? stages.map((stage) => stage.value),
    },
  });
  const { values, errors } = state;

  return (
    <form action={action} noValidate className="flex flex-col gap-6">
      {commodity ? (
        <>
          <input type="hidden" name="existing" value={commodity.key} />
          <input type="hidden" name="unit" value={commodity.unit} />
        </>
      ) : null}
      {state.message ? <FormAlert>{state.message}</FormAlert> : null}

      {/* Remounts with the submitted values, since React resets uncontrolled fields after an action. */}
      <Fragment key={JSON.stringify(values)}>
        <div className="grid gap-5 sm:grid-cols-2">
          <TextField
            name="name"
            label="Name"
            autoComplete="off"
            placeholder="Yellow maize"
            defaultValue={values.name}
            error={errors.name}
            icon={<Package aria-hidden="true" size={18} />}
          />
          <TextField
            name="key"
            label="Key"
            autoComplete="off"
            placeholder="yellow-maize"
            help={
              commodity ? 'Keys never change.' : 'Lowercase. Field forms and batches refer to it.'
            }
            defaultValue={values.key}
            disabled={Boolean(commodity)}
            error={errors.key}
            icon={<Hash aria-hidden="true" size={18} />}
          />
          <TextField
            name="unit"
            label="Counted in"
            autoComplete="off"
            placeholder="kg, bag or crate"
            help={commodity ? 'Fixed once batches use it.' : 'The unit batches are counted in.'}
            defaultValue={values.unit}
            disabled={Boolean(commodity)}
            error={errors.unit}
            icon={<Ruler aria-hidden="true" size={18} />}
          />
          <div className="grid grid-cols-2 gap-3">
            <TextField
              name="pieces_per_unit"
              type="number"
              min={1}
              label="Pieces per unit"
              optional
              placeholder="30"
              defaultValue={values.pieces_per_unit}
              error={errors.pieces_per_unit}
            />
            <TextField
              name="piece_name"
              label="Piece name"
              optional
              placeholder="egg"
              defaultValue={values.piece_name}
              error={errors.piece_name}
            />
          </div>
        </div>

        <TextField
          name="grades"
          label="Grades"
          optional
          autoComplete="off"
          placeholder="A, B, reject"
          help="Separate grades with commas. Field staff pick one when grading."
          defaultValue={values.grades}
          error={errors.grades}
          icon={<Tags aria-hidden="true" size={18} />}
        />

        <CheckChips
          name="stages"
          legend="Stages it passes through"
          help="The field app offers capture steps for these stages only."
          options={stages}
          defaultValue={values.stages}
          error={errors.stages}
        />
      </Fragment>

      <div className="flex justify-end">
        <SubmitButton
          pendingLabel="Saving"
          icon={<Save aria-hidden="true" size={18} className="text-lime" />}
        >
          {commodity ? 'Save commodity' : 'Add commodity'}
        </SubmitButton>
      </div>
    </form>
  );
}
