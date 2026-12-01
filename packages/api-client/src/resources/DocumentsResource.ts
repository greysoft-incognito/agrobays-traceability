import type { DocumentListItem, PageQuery, Paginated, TraceDocument } from '../types';
import { Resource } from './Resource';

export class DocumentsResource extends Resource {
  list(query: PageQuery = {}): Promise<Paginated<DocumentListItem>> {
    return this.http.getPage('/documents', query);
  }

  find(id: string): Promise<TraceDocument> {
    return this.http.get(`/documents/${encodeURIComponent(id)}`);
  }

  generate(validationRunId: string): Promise<TraceDocument> {
    return this.http.post('/documents', { validation_run_id: validationRunId });
  }
}
