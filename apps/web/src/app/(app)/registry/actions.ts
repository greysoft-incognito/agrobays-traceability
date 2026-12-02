'use server';

import type {
  ActorType,
  DictionaryKey,
  NewFact,
  SiteKind,
  VerificationStatus,
} from '@agrobays/api-client';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { api } from '@/lib/api';
import { FormFailure, text, type FormState } from '@/lib/forms';
import { routes } from '@/lib/routes';

const FORBIDDEN = 'Only client admins and operators can change the registry.';

export type ActorValues = {
  type: string;
  roles: string[];
  legal_name: string;
  phone: string;
  site_id: string;
  documents: { kind: string; number: string }[];
};

export async function registerActor(
  _state: FormState<ActorValues>,
  form: FormData,
): Promise<FormState<ActorValues>> {
  const kinds = form.getAll('document_kind').map(String);
  const numbers = form.getAll('document_number').map(String);
  const values: ActorValues = {
    type: text(form, 'type') ?? '',
    roles: form.getAll('roles').map(String),
    legal_name: text(form, 'legal_name') ?? '',
    phone: text(form, 'phone') ?? '',
    site_id: text(form, 'site_id') ?? '',
    documents: kinds.map((kind, index) => ({
      kind: kind.trim(),
      number: (numbers[index] ?? '').trim(),
    })),
  };
  const errors: Record<string, string> = {};

  if (!values.type) {
    errors.type = 'Choose what this actor does.';
  }

  if (!values.legal_name) {
    errors.legal_name = 'Enter their legal or business name.';
  }

  const documents = values.documents.filter((document) => document.kind || document.number);

  if (documents.some((document) => !document.kind || !document.number)) {
    errors.documents = 'Give each ID document both a type and a number.';
  }

  if (Object.keys(errors).length) {
    return { status: 'error', message: null, errors, values };
  }

  let id: string;

  try {
    const actor = await (
      await api()
    ).actors.register({
      type: values.type as ActorType,
      roles: [...new Set([values.type, ...values.roles])] as ActorType[],
      legal_name: values.legal_name,
      phone: values.phone || null,
      site_id: values.site_id || null,
      documents: documents.length ? documents : null,
    });

    id = actor.id;
  } catch (error) {
    const failure = FormFailure.from(error, FORBIDDEN);

    return {
      ...failure.state(values),
      errors: Object.fromEntries(
        Object.entries(failure.errors).map(([key, message]) => [
          key.startsWith('documents.') ? 'documents' : key.replace(/^roles\..*/, 'roles'),
          message,
        ]),
      ),
    };
  }

  redirect(`${routes.actor(id)}?notice=registered`);
}

export type ActorSettingsValues = {
  roles: string[];
  verification_status: string;
  site_id: string;
  discloses_name_publicly: boolean;
};

export async function updateActor(
  state: FormState<ActorSettingsValues>,
  form: FormData,
): Promise<FormState<ActorSettingsValues>> {
  const id = String(form.get('actor') ?? '');
  const values: ActorSettingsValues = {
    roles: form.getAll('roles').map(String),
    verification_status: text(form, 'verification_status') ?? state.values.verification_status,
    site_id: text(form, 'site_id') ?? '',
    discloses_name_publicly: form.has('discloses_name_publicly'),
  };

  if (!values.roles.length) {
    return { status: 'error', message: null, errors: { roles: 'Keep at least one role.' }, values };
  }

  try {
    await (
      await api()
    ).actors.update(id, {
      roles: values.roles as ActorType[],
      verification_status: values.verification_status as VerificationStatus,
      site_id: values.site_id || null,
      discloses_name_publicly: values.discloses_name_publicly,
    });
  } catch (error) {
    return FormFailure.from(error, FORBIDDEN).state(values);
  }

  revalidatePath(routes.actor(id));

  return { status: 'done', message: 'Changes saved.', errors: {}, values };
}

export type FactValues = { key: string; value: string };

/** Records a dictionary fact about an actor or site, typed by the key's value type. */
export async function recordFact(
  _state: FormState<FactValues>,
  form: FormData,
): Promise<FormState<FactValues>> {
  const subjectType = String(form.get('subject_type')) as NewFact['subject_type'];
  const subjectId = String(form.get('subject_id') ?? '');
  const values: FactValues = {
    key: text(form, 'key') ?? '',
    value:
      form.get('value_type') === 'boolean'
        ? String(form.has('value'))
        : (text(form, 'value') ?? ''),
  };

  if (!values.key) {
    return {
      status: 'error',
      message: null,
      errors: { key: 'Choose what you are recording.' },
      values,
    };
  }

  if (values.value === '') {
    return { status: 'error', message: null, errors: { value: 'Enter a value.' }, values };
  }

  const client = await api();
  const dictionary = await client.profiles.dictionary({ per_page: 100 });
  const entry = dictionary.data.find((candidate) => candidate.key === values.key);
  const value = entry ? coerce(entry, values.value) : values.value;

  if (value === undefined) {
    return { status: 'error', message: null, errors: { value: 'Enter a number.' }, values };
  }

  try {
    await client.facts.record({
      subject_type: subjectType,
      subject_id: subjectId,
      key: values.key,
      value,
      unit: entry?.unit ?? null,
    });
  } catch (error) {
    return FormFailure.from(error, 'Only members who capture records can add facts.').state(values);
  }

  revalidatePath(subjectType === 'actor' ? routes.actor(subjectId) : routes.registry('sites'));

  return {
    status: 'done',
    message: `${entry?.label ?? values.key} recorded.`,
    errors: {},
    values: { key: '', value: '' },
  };
}

function coerce(entry: DictionaryKey, raw: string): NewFact['value'] | undefined {
  switch (entry.value_type) {
    case 'number':
    case 'integer': {
      const number = Number(raw);

      return Number.isNaN(number) ? undefined : number;
    }
    case 'boolean':
      return raw === 'true';
    default:
      return raw;
  }
}

export type SiteValues = { name: string; kind: string };

export async function createSite(
  _state: FormState<SiteValues>,
  form: FormData,
): Promise<FormState<SiteValues>> {
  const values: SiteValues = { name: text(form, 'name') ?? '', kind: text(form, 'kind') ?? '' };
  const errors: Record<string, string> = {};

  if (!values.name) {
    errors.name = 'Enter the name people use for this place.';
  }

  if (!values.kind) {
    errors.kind = 'Choose what kind of place it is.';
  }

  if (Object.keys(errors).length) {
    return { status: 'error', message: null, errors, values };
  }

  let name: string;

  try {
    name = (await (await api()).sites.create({ name: values.name, kind: values.kind as SiteKind }))
      .name;
  } catch (error) {
    return FormFailure.from(error, FORBIDDEN).state(values);
  }

  redirect(`${routes.registry('sites')}&added=${encodeURIComponent(name)}`);
}
