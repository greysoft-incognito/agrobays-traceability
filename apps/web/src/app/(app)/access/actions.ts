'use server';

import type { AccessLevel } from '@agrobays/api-client';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { api } from '@/lib/api';
import { FormFailure, text, type FormState } from '@/lib/forms';
import { routes } from '@/lib/routes';

const FORBIDDEN = 'Only client admins can change who is in this workspace.';

export type InviteValues = {
  firstname: string;
  lastname: string;
  email: string;
  phone: string;
  access_level: string;
};

export async function inviteMember(
  _state: FormState<InviteValues>,
  form: FormData,
): Promise<FormState<InviteValues>> {
  const values: InviteValues = {
    firstname: text(form, 'firstname') ?? '',
    lastname: text(form, 'lastname') ?? '',
    email: (text(form, 'email') ?? '').toLowerCase(),
    phone: text(form, 'phone') ?? '',
    access_level: text(form, 'access_level') ?? '',
  };
  const errors: Record<string, string> = {};

  if (!values.firstname) {
    errors.firstname = 'Enter their first name.';
  }

  if (!values.email && !values.phone) {
    errors.email = 'Enter an email or a phone number so they can sign in.';
  }

  if (!values.access_level) {
    errors.access_level = 'Choose what they can see.';
  }

  if (Object.keys(errors).length) {
    return { status: 'error', message: null, errors, values };
  }

  let name: string;

  try {
    const member = await (
      await api()
    ).workspace.addMember({
      firstname: values.firstname,
      lastname: values.lastname || null,
      email: values.email || null,
      phone: values.phone || null,
      access_level: values.access_level as AccessLevel,
    });

    name = member.name;
  } catch (error) {
    return FormFailure.from(error, FORBIDDEN).state(values);
  }

  redirect(`${routes.access}?added=${encodeURIComponent(name)}`);
}

export type MemberActionState = { error: string | null };

/** Changes a member's access level, or removes them when the form sends `intent=remove`. */
export async function updateMember(
  _state: MemberActionState,
  form: FormData,
): Promise<MemberActionState> {
  const id = String(form.get('member') ?? '');
  const client = await api();

  try {
    if (form.get('intent') === 'remove') {
      await client.workspace.removeMember(id);
    } else {
      await client.workspace.changeAccess(id, String(form.get('access_level')) as AccessLevel);
    }
  } catch (error) {
    const failure = FormFailure.from(error, FORBIDDEN);

    return { error: Object.values(failure.errors)[0] ?? failure.message };
  }

  revalidatePath(routes.access);

  return { error: null };
}
