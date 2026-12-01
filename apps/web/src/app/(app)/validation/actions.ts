'use server';

import { ApiError } from '@agrobays/api-client';
import { redirect } from 'next/navigation';
import { api, guard } from '@/lib/api';
import { routes } from '@/lib/routes';

export async function runValidation(form: FormData): Promise<void> {
  const batch = String(form.get('batch') ?? '').trim().toUpperCase();
  const profile = String(form.get('profile') ?? '');

  const target = `${routes.validation(batch)}&profile=${encodeURIComponent(profile)}`;

  try {
    await guard((await api()).validation.run({ batch_code: batch, profile_version_id: profile }));
  } catch (error) {
    if (error instanceof ApiError && error.isValidation) {
      redirect(`${target}&error=unknown`);
    }

    throw error;
  }

  redirect(target);
}

export async function generateCertificate(form: FormData): Promise<void> {
  const runId = String(form.get('run') ?? '');
  const batch = String(form.get('batch') ?? '');
  const profile = String(form.get('profile') ?? '');

  let documentId: string;

  try {
    documentId = (await guard((await api()).documents.generate(runId))).id;
  } catch (error) {
    if (error instanceof ApiError && error.isValidation) {
      redirect(`${routes.validation(batch)}&profile=${encodeURIComponent(profile)}&notice=stale`);
    }

    throw error;
  }

  redirect(routes.documents(documentId));
}
