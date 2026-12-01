import type { DocumentFormat, DocumentListItem, PageQuery, Paginated, TraceDocument } from '../types';
import { Resource } from './Resource';

export class DocumentsResource extends Resource {
  list(query: PageQuery = {}): Promise<Paginated<DocumentListItem>> {
    return this.http.getPage('/documents', query);
  }

  find(id: string): Promise<TraceDocument> {
    return this.http.get(this.path(id));
  }

  /** Only a run with every requirement met, and the newest run for its batch, can produce a certificate. */
  generate(validationRunId: string): Promise<TraceDocument> {
    return this.http.post('/documents', { validation_run_id: validationRunId });
  }

  /** The issued file itself; its `X-Content-Hash` header matches the document's `content_hash`. */
  download(id: string, format: DocumentFormat): Promise<Response> {
    return this.http.file(`${this.path(id)}/download`, { format });
  }

  private path(id: string): string {
    return `/documents/${encodeURIComponent(id)}`;
  }
}
