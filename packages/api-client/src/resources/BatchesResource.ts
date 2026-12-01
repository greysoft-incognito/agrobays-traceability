import type { Genealogy, GenealogyView, PageQuery, Paginated, TraceEvent } from '../types';
import { Resource } from './Resource';

export class BatchesResource extends Resource {
  genealogy(code: string, view: GenealogyView = 'full'): Promise<Genealogy> {
    return this.http.get(`/batches/${encodeURIComponent(code)}/genealogy`, {
      direction: 'backward',
      view,
    });
  }

  events(
    code: string,
    query: PageQuery & { view?: GenealogyView } = {},
  ): Promise<Paginated<TraceEvent>> {
    return this.http.getPage(`/batches/${encodeURIComponent(code)}/events`, query);
  }
}
