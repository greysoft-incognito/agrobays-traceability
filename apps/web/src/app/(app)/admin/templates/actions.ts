'use server';

import { ApiError } from '@agrobays/api-client';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { api } from '@/lib/api';
import { FormFailure, type FormState } from '@/lib/forms';
import { routes } from '@/lib/routes';

const PLATFORM_ONLY = 'Only platform admins can change templates.';

export type TemplateValues = Record<string, string>;

/** Saves a template's text. A field left empty or equal to its default goes back to the default. */
export async function saveTemplate(
  _state: FormState<TemplateValues>,
  form: FormData,
): Promise<FormState<TemplateValues>> {
  const key = String(form.get('template') ?? '');
  const client = await api();
  let template;

  try {
    template = await client.templates.find(key);
  } catch (error) {
    return FormFailure.from(error, PLATFORM_ONLY).state({});
  }

  const texts = template.fields.filter((field) => field.kind === 'text');
  const values = Object.fromEntries(
    texts.map((field) => [field.name, String(form.get(field.name) ?? '')]),
  );
  const fields = Object.fromEntries(
    texts.map((field) => {
      const value = values[field.name]!.trim();

      return [field.name, value === '' || value === field.default ? null : value];
    }),
  );

  try {
    await client.templates.update(key, fields);
  } catch (error) {
    const failure = FormFailure.from(error, PLATFORM_ONLY);
    const errors = Object.fromEntries(
      Object.entries(failure.errors).map(([name, message]) => [
        name.replace(/^fields\./, ''),
        message,
      ]),
    );

    return { status: 'error', message: failure.message, errors, values };
  }

  revalidatePath(routes.templates());

  return { status: 'done', message: 'Template saved.', errors: {}, values };
}

/** Puts every field of a template, images included, back to its default. */
export async function resetTemplate(form: FormData): Promise<void> {
  const key = String(form.get('template') ?? '');

  await follow(() => api().then((client) => client.templates.reset(key)));
  revalidatePath(routes.templates());
  redirect(routes.templates(key, 'reset'));
}

export type ImageState = { status: 'idle' | 'done' | 'error'; message: string | null };

/** Uploads an image field, such as the certificate logo. */
export async function uploadTemplateImage(_state: ImageState, form: FormData): Promise<ImageState> {
  const key = String(form.get('template') ?? '');
  const field = String(form.get('field') ?? '');
  const image = form.get('image');

  if (!(image instanceof File) || image.size === 0) {
    return { status: 'error', message: 'Choose an image to upload.' };
  }

  if (!['image/jpeg', 'image/png', 'image/webp'].includes(image.type)) {
    return { status: 'error', message: 'Use a JPEG, PNG or WebP image.' };
  }

  if (image.size > 2 * 1024 * 1024) {
    return { status: 'error', message: 'Use an image up to 2 MB.' };
  }

  try {
    await (await api()).templates.uploadImage(key, field, image);
  } catch (error) {
    const failure = FormFailure.from(error, PLATFORM_ONLY);

    return { status: 'error', message: failure.errors.image ?? failure.message };
  }

  revalidatePath(routes.templates());

  return { status: 'done', message: 'Image saved.' };
}

export async function removeTemplateImage(form: FormData): Promise<void> {
  const key = String(form.get('template') ?? '');
  const field = String(form.get('field') ?? '');

  await follow(() => api().then((client) => client.templates.removeImage(key, field)));
  revalidatePath(routes.templates());
  redirect(routes.templates(key, 'image-removed'));
}

/** Runs a write, sending an expired session back to login and any other API refusal to the page. */
async function follow(write: () => Promise<unknown>): Promise<void> {
  try {
    await write();
  } catch (error) {
    if (!(error instanceof ApiError)) {
      throw error;
    }

    if (error.isUnauthorized) {
      redirect('/login?expired=1');
    }

    redirect(routes.templates(undefined, 'unavailable'));
  }
}
