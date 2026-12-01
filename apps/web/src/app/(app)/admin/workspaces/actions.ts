'use server';

import type { WorkspaceStatus } from '@agrobays/api-client';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { api } from '@/lib/api';
import { FormFailure, text, type FormState } from '@/lib/forms';
import { routes } from '@/lib/routes';

const FORBIDDEN = 'Only platform admins can manage client workspaces.';

export type NewWorkspaceValues = {
  name: string;
  slug: string;
  commodity: string;
  profiles: string[];
  active_profile: string;
  public_lookup: boolean;
  firstname: string;
  lastname: string;
  email: string;
  phone: string;
};

/** Maps the API's nested `admin.*` error keys onto the form's flat field names. */
function flatten(errors: Record<string, string>): Record<string, string> {
  return Object.fromEntries(
    Object.entries(errors).map(([key, message]) => [
      key.replace(/^admin\./, '').replace(/^profiles\.\d+$/, 'profiles'),
      message,
    ]),
  );
}

export async function createWorkspace(
  _state: FormState<NewWorkspaceValues>,
  form: FormData,
): Promise<FormState<NewWorkspaceValues>> {
  const profiles = form.getAll('profiles').map(String);
  const values: NewWorkspaceValues = {
    name: text(form, 'name') ?? '',
    slug: (text(form, 'slug') ?? '').toLowerCase(),
    commodity: text(form, 'commodity') ?? '',
    profiles,
    active_profile: text(form, 'active_profile') ?? '',
    public_lookup: form.get('public_lookup') === 'on',
    firstname: text(form, 'firstname') ?? '',
    lastname: text(form, 'lastname') ?? '',
    email: (text(form, 'email') ?? '').toLowerCase(),
    phone: text(form, 'phone') ?? '',
  };
  const errors: Record<string, string> = {};

  if (!values.name) {
    errors.name = 'Name the workspace.';
  }

  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(values.slug)) {
    errors.slug = 'Use lowercase letters and numbers, separated by single hyphens.';
  }

  if (!values.commodity) {
    errors.commodity = 'Choose what they trace.';
  }

  if (!profiles.length) {
    errors.profiles = 'Enable at least one destination profile.';
  }

  if (!values.firstname) {
    errors.firstname = 'Enter the first admin’s first name.';
  }

  if (!values.email && !values.phone) {
    errors.email = 'Enter an email or a phone number so they can sign in.';
  }

  if (Object.keys(errors).length) {
    return { status: 'error', message: null, errors, values };
  }

  const active = profiles.includes(values.active_profile) ? values.active_profile : profiles[0]!;
  let id: string;

  try {
    const workspace = await (
      await api()
    ).workspaces.create({
      name: values.name,
      slug: values.slug,
      commodity: values.commodity,
      profiles: [active, ...profiles.filter((profile) => profile !== active)],
      public_lookup: values.public_lookup,
      admin: {
        firstname: values.firstname,
        lastname: values.lastname || null,
        email: values.email || null,
        phone: values.phone || null,
      },
    });

    id = workspace.id;
  } catch (error) {
    const failure = FormFailure.from(error, FORBIDDEN);

    return { status: 'error', message: failure.message, errors: flatten(failure.errors), values };
  }

  revalidatePath(routes.workspaces());
  redirect(`${routes.workspace(id)}?created=1`);
}

export type WorkspaceSettingsValues = {
  name: string;
  status: string;
  active_profile: string;
  public_lookup: boolean;
};

export async function updateWorkspace(
  _state: FormState<WorkspaceSettingsValues>,
  form: FormData,
): Promise<FormState<WorkspaceSettingsValues>> {
  const id = String(form.get('workspace') ?? '');
  const values: WorkspaceSettingsValues = {
    name: text(form, 'name') ?? '',
    status: text(form, 'status') ?? 'active',
    active_profile: text(form, 'active_profile') ?? '',
    public_lookup: form.get('public_lookup') === 'on',
  };

  if (!values.name) {
    return { status: 'error', message: null, errors: { name: 'Name the workspace.' }, values };
  }

  try {
    await (
      await api()
    ).workspaces.update(id, {
      name: values.name,
      status: values.status as WorkspaceStatus,
      active_profile: values.active_profile || undefined,
      public_lookup: values.public_lookup,
    });
  } catch (error) {
    return FormFailure.from(error, FORBIDDEN).state(values);
  }

  revalidatePath(routes.workspace(id));
  revalidatePath(routes.workspaces());

  return { status: 'done', message: 'Workspace saved.', errors: {}, values };
}

export type EnableProfileValues = { profile: string; active: boolean };

export async function enableProfile(
  _state: FormState<EnableProfileValues>,
  form: FormData,
): Promise<FormState<EnableProfileValues>> {
  const id = String(form.get('workspace') ?? '');
  const values: EnableProfileValues = {
    profile: text(form, 'profile') ?? '',
    active: form.get('active') === 'on',
  };

  if (!values.profile) {
    return { status: 'error', message: null, errors: { profile: 'Choose a profile.' }, values };
  }

  try {
    await (await api()).workspaces.enableProfile(id, values.profile, values.active);
  } catch (error) {
    return FormFailure.from(error, FORBIDDEN).state(values);
  }

  revalidatePath(routes.workspace(id));

  return {
    status: 'done',
    message: 'Profile enabled.',
    errors: {},
    values: { profile: '', active: false },
  };
}
