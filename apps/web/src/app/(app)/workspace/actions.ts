'use server';

import type { CommodityStage, NewDictionaryKey, ValueType } from '@agrobays/api-client';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { api } from '@/lib/api';
import { FormFailure, listOf, text, type FormState } from '@/lib/forms';
import { routes } from '@/lib/routes';

const STAFF_ONLY = 'Only client admins and operators can change the workspace setup.';

export type WorkspaceValues = { name: string; active_profile: string; public_lookup: boolean };

export async function saveWorkspace(
  _state: FormState<WorkspaceValues>,
  form: FormData,
): Promise<FormState<WorkspaceValues>> {
  const values: WorkspaceValues = {
    name: text(form, 'name') ?? '',
    active_profile: text(form, 'active_profile') ?? '',
    public_lookup: form.get('public_lookup') === 'on',
  };

  if (!values.name) {
    return { status: 'error', message: null, errors: { name: 'Name the workspace.' }, values };
  }

  try {
    await (
      await api()
    ).workspace.update({
      name: values.name,
      active_profile: values.active_profile || undefined,
      public_lookup: values.public_lookup,
    });
  } catch (error) {
    return FormFailure.from(error, 'Only client admins can change the workspace.').state(values);
  }

  revalidatePath(routes.workspaceSetup());

  return { status: 'done', message: 'Workspace saved.', errors: {}, values };
}

export type CommodityValues = {
  key: string;
  name: string;
  unit: string;
  pieces_per_unit: string;
  piece_name: string;
  grades: string;
  stages: string[];
};

/** Adds a commodity, or updates the one named in `existing`. */
export async function saveCommodity(
  _state: FormState<CommodityValues>,
  form: FormData,
): Promise<FormState<CommodityValues>> {
  const existing = text(form, 'existing');
  const values: CommodityValues = {
    key: existing ?? (text(form, 'key') ?? '').toLowerCase(),
    name: text(form, 'name') ?? '',
    unit: text(form, 'unit') ?? '',
    pieces_per_unit: text(form, 'pieces_per_unit') ?? '',
    piece_name: text(form, 'piece_name') ?? '',
    grades: listOf(form, 'grades').join(', '),
    stages: form.getAll('stages').map(String),
  };
  const errors: Record<string, string> = {};

  if (!/^[a-z][a-z0-9_-]{0,31}$/.test(values.key)) {
    errors.key = 'Start with a letter; use lowercase letters, numbers, hyphens or underscores.';
  }

  if (!values.name) {
    errors.name = 'Name the commodity.';
  }

  if (!values.unit) {
    errors.unit = 'Enter the unit it is counted in.';
  }

  if (
    values.pieces_per_unit &&
    !(Number.isInteger(Number(values.pieces_per_unit)) && Number(values.pieces_per_unit) >= 1)
  ) {
    errors.pieces_per_unit = 'Use a whole number of 1 or more.';
  }

  if (!values.stages.length) {
    errors.stages = 'Choose at least one stage.';
  }

  if (Object.keys(errors).length) {
    return { status: 'error', message: null, errors, values };
  }

  const commodity = {
    key: values.key,
    name: values.name,
    unit: values.unit,
    pieces_per_unit: values.pieces_per_unit ? Number(values.pieces_per_unit) : null,
    piece_name: values.piece_name || null,
    grades: listOf(form, 'grades'),
    stages: values.stages as CommodityStage[],
  };

  try {
    const client = await api();

    if (existing) {
      await client.commodities.update(existing, commodity);
    } else {
      await client.commodities.create(commodity);
    }
  } catch (error) {
    return FormFailure.from(error, STAFF_ONLY).state(values);
  }

  revalidatePath(routes.workspaceSetup('commodities'));
  redirect(`${routes.workspaceSetup('commodities')}&saved=${encodeURIComponent(values.name)}`);
}

export type FieldValues = {
  key: string;
  label: string;
  group: string;
  value_type: string;
  unit: string;
  options: string;
  new_options: string;
  subjects: string[];
  help: string;
};

/** Adds a data dictionary key, or updates the one named in `existing`. */
export async function saveField(
  _state: FormState<FieldValues>,
  form: FormData,
): Promise<FormState<FieldValues>> {
  const existing = text(form, 'existing');
  const values: FieldValues = {
    key: existing ?? (text(form, 'key') ?? '').toLowerCase(),
    label: text(form, 'label') ?? '',
    group: text(form, 'group') ?? '',
    value_type: text(form, 'value_type') ?? '',
    unit: text(form, 'unit') ?? '',
    options: listOf(form, 'options').join(', '),
    new_options: listOf(form, 'new_options').join(', '),
    subjects: form.getAll('subjects').map(String),
    help: text(form, 'help') ?? '',
  };
  const options = [...new Set([...listOf(form, 'options'), ...listOf(form, 'new_options')])];
  const errors: Record<string, string> = {};

  if (!existing && !/^[a-z][a-z0-9_.]{1,63}$/.test(values.key)) {
    errors.key = 'Use lowercase letters, numbers, dots or underscores, such as storage.humidity.';
  }

  if (!values.label) {
    errors.label = 'Give it a label people will see in forms.';
  }

  if (!existing && !values.value_type) {
    errors.value_type = 'Choose what kind of value it holds.';
  }

  if (!existing && values.value_type === 'enum' && !options.length) {
    errors.options = 'List the choices, separated by commas.';
  }

  if (!existing && !values.subjects.length) {
    errors.subjects = 'Choose what it is recorded on.';
  }

  if (Object.keys(errors).length) {
    return { status: 'error', message: null, errors, values };
  }

  try {
    const client = await api();
    const changes = {
      label: values.label,
      group: values.group || undefined,
      unit: values.unit || null,
      help: values.help || null,
      options: options.length ? options : undefined,
    };

    if (existing) {
      await client.profiles.updateDictionaryKey(existing, changes);
    } else {
      await client.profiles.addDictionaryKey({
        ...changes,
        key: values.key,
        value_type: values.value_type as ValueType,
        subjects: values.subjects as NewDictionaryKey['subjects'],
      });
    }
  } catch (error) {
    const failure = FormFailure.from(error, STAFF_ONLY);
    const { key, ...rest } = failure.errors;

    return {
      status: 'error',
      message: existing && key ? key : failure.message,
      errors: existing ? rest : failure.errors,
      values,
    };
  }

  revalidatePath(routes.workspaceSetup('fields'));
  redirect(`${routes.workspaceSetup('fields')}&saved=${encodeURIComponent(values.label)}`);
}
