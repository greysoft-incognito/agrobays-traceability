import 'server-only';
import type { CratePageText } from '@agrobays/api-client';
import { guestApi } from '@/lib/api';

/** The crate page's wording as platform admins set it, falling back to the defaults when the API cannot answer. */
export class CratePageCopy {
  static readonly DEFAULTS: CratePageText = {
    traced_badge: 'Traced to source',
    partly_traced_badge: 'Partly traced',
    journey_heading: 'Its journey',
    privacy_named:
      "The farm's name is shown because the farm agreed to it. Personal details of farmers and buyers are never shown here.",
    privacy_pseudonymous:
      'Farms are shown by pseudonym. Personal details of farmers and buyers are never shown here.',
    missing_title: 'We could not find this crate',
    missing_message: 'Check the code on the label. Codes look like AB-2291.',
  };

  static async load(): Promise<CratePageText> {
    const text = await guestApi()
      .public.template<Partial<CratePageText>>('crate_page')
      .catch(() => ({}));

    return { ...CratePageCopy.DEFAULTS, ...text };
  }
}
