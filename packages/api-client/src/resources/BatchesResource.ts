import type {
  Batch,
  BatchKind,
  Genealogy,
  GenealogyView,
  PageQuery,
  Paginated,
  TraceDirection,
  TraceEvent,
  TraceStep,
} from '../types';
import { Resource } from './Resource';

export class BatchesResource extends Resource {
  list(query: PageQuery & { kind?: BatchKind } = {}): Promise<Paginated<Batch>> {
    return this.http.getPage('/batches', query);
  }

  find(code: string): Promise<Batch> {
    return this.http.get(this.path(code));
  }

  /** Backward genealogy in stage columns; members who can't see identities always get the buyer view. */
  genealogy(code: string, view: GenealogyView = 'full'): Promise<Genealogy> {
    return this.http.get(`${this.path(code)}/genealogy`, { view });
  }

  /** History of the batch and everything upstream of it, or of the batch alone with `scope: 'own'`. */
  events(
    code: string,
    query: PageQuery & { scope?: 'lineage' | 'own' } = {},
  ): Promise<Paginated<TraceEvent>> {
    return this.http.getPage(`${this.path(code)}/events`, query);
  }

  trace(
    code: string,
    query: PageQuery & { direction?: TraceDirection } = {},
  ): Promise<Paginated<TraceStep>> {
    return this.http.getPage(`${this.path(code)}/trace`, query);
  }

  private path(code: string): string {
    return `/batches/${encodeURIComponent(code)}`;
  }
}
