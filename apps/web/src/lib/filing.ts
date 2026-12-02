import type { TraceDocument } from '@agrobays/api-client';

type Pathway = { pathway: string; label: string };

/** Which authority, if any, a document's profile files with. Mirrors each profile's submission pathway in the API. */
export class FilingPathways {
  private static readonly BY_PROFILE: Record<string, Pathway> = {
    'eu-deforestation': { pathway: 'eu-traces', label: 'EU TRACES' },
  };

  static forDocument(document: Pick<TraceDocument, 'profile_version'>): Pathway | null {
    return FilingPathways.BY_PROFILE[document.profile_version.slug] ?? null;
  }
}
