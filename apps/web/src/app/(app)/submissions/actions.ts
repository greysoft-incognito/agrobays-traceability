'use server';

import { ApiError, type FilingInputs } from '@agrobays/api-client';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { api } from '@/lib/api';
import { FormFailure, text, type FormState } from '@/lib/forms';
import { routes } from '@/lib/routes';

export type FilingValues = {
  activity_type: string;
  country_of_activity: string;
  border_cross_country: string;
  description_of_goods: string;
  net_weight_kg: string;
  geolocation_confidential: boolean;
  comment: string;
};

const COUNTRY = /^[A-Z]{2}$/;

/** Queues a document's filing, then shows it on the filings page. */
export async function fileDocument(
  _state: FormState<FilingValues>,
  form: FormData,
): Promise<FormState<FilingValues>> {
  const documentId = text(form, 'document') ?? '';
  const values: FilingValues = {
    activity_type: text(form, 'activity_type') ?? '',
    country_of_activity: (text(form, 'country_of_activity') ?? '').toUpperCase(),
    border_cross_country: (text(form, 'border_cross_country') ?? '').toUpperCase(),
    description_of_goods: text(form, 'description_of_goods') ?? '',
    net_weight_kg: text(form, 'net_weight_kg') ?? '',
    geolocation_confidential: form.get('geolocation_confidential') === 'on',
    comment: text(form, 'comment') ?? '',
  };
  const errors: Record<string, string> = {};

  if (!['IMPORT', 'EXPORT', 'DOMESTIC'].includes(values.activity_type)) {
    errors.activity_type = 'Choose what the shipment is.';
  }

  for (const key of ['country_of_activity', 'border_cross_country'] as const) {
    if (values[key] && !COUNTRY.test(values[key])) {
      errors[key] = 'Use the two-letter country code, such as NL.';
    }
  }

  if (values.net_weight_kg && !(Number(values.net_weight_kg) > 0)) {
    errors.net_weight_kg = 'Enter a weight above zero.';
  }

  if (values.description_of_goods.length > 150) {
    errors.description_of_goods = 'Keep it to 150 characters.';
  }

  if (Object.keys(errors).length) {
    return { status: 'error', message: null, errors, values };
  }

  const inputs: FilingInputs = {
    activity_type: values.activity_type as FilingInputs['activity_type'],
    country_of_activity: values.country_of_activity || null,
    border_cross_country: values.border_cross_country || null,
    description_of_goods: values.description_of_goods || null,
    net_weight_kg: values.net_weight_kg ? Number(values.net_weight_kg) : null,
    geolocation_confidential: values.geolocation_confidential,
    comment: values.comment || null,
  };
  let number: string;

  try {
    number = (await (await api()).submissions.file(documentId, inputs)).document_number;
  } catch (error) {
    const failure = FormFailure.from(error, 'Only client admins and operators can file documents.');
    const problem = failure.errors.pathway ?? failure.errors.document;

    return problem
      ? { status: 'error', message: problem, errors: failure.errors, values }
      : failure.state(values);
  }

  revalidatePath(routes.submissions());
  redirect(routes.submissions({ filed: number }));
}

/** Sends a failed filing again, or asks the authority for its answer now. */
export async function followUpFiling(form: FormData): Promise<void> {
  const id = text(form, 'submission') ?? '';
  const intent = form.get('intent') === 'retry' ? 'retry' : 'check';
  const back = text(form, 'back') ?? routes.submissions();
  let notice: string = intent === 'retry' ? 'retried' : 'checked';

  try {
    const client = await api();

    await (intent === 'retry' ? client.submissions.retry(id) : client.submissions.check(id));
  } catch (error) {
    if (!(error instanceof ApiError)) {
      throw error;
    }

    if (error.isUnauthorized) {
      redirect('/login?expired=1');
    }

    notice = 'unavailable';
  }

  revalidatePath(routes.submissions());

  const url = new URL(back, 'http://app.local');

  url.searchParams.set('notice', notice);
  redirect(`${url.pathname}${url.search}`);
}

export type CredentialValues = { environment: string; username: string; client_id: string };

/** Saves the workspace's credentials for one filing pathway. The key is never sent back. */
export async function saveFilingCredentials(
  _state: FormState<CredentialValues>,
  form: FormData,
): Promise<FormState<CredentialValues>> {
  const pathway = text(form, 'pathway') ?? '';
  const key = text(form, 'authentication_key');
  const values: CredentialValues = {
    environment: text(form, 'environment') ?? '',
    username: text(form, 'username') ?? '',
    client_id: text(form, 'client_id') ?? '',
  };
  const errors: Record<string, string> = {};

  if (!values.environment) {
    errors.environment = 'Choose where to file.';
  }

  if (!values.username) {
    errors.username = 'Enter the EU Login username.';
  }

  if (!key) {
    errors.authentication_key = 'Paste the authentication key.';
  }

  if (Object.keys(errors).length) {
    return { status: 'error', message: null, errors, values };
  }

  try {
    await (
      await api()
    ).submissions.saveCredentials(pathway, {
      environment: values.environment,
      username: values.username,
      authentication_key: key!,
      client_id: values.client_id || null,
    });
  } catch (error) {
    return FormFailure.from(error, 'Only client admins can change filing credentials.').state(
      values,
    );
  }

  revalidatePath(routes.workspaceSetup('filing'));
  redirect(`${routes.workspaceSetup('filing')}&saved=${encodeURIComponent('the credentials')}`);
}
