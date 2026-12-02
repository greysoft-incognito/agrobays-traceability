import type {
  FilingInputs,
  Paginated,
  Submission,
  SubmissionCredentials,
  SubmissionPathway,
  SubmissionQuery,
} from '../types';
import { Resource } from './Resource';

/** Documents filed directly with the authority their profile names. */
export class SubmissionsResource extends Resource {
  list(query: SubmissionQuery = {}): Promise<Paginated<Submission>> {
    return this.http.getPage('/submissions', query);
  }

  find(id: string): Promise<Submission> {
    return this.http.get(this.path(id));
  }

  /** Queues the filing; the API sends it in the background. */
  file(documentId: string, inputs: FilingInputs): Promise<Submission> {
    return this.http.post(`/documents/${encodeURIComponent(documentId)}/submissions`, inputs);
  }

  /** Sends a failed filing again. */
  retry(id: string): Promise<Submission> {
    return this.http.post(`${this.path(id)}/retry`);
  }

  /** Asks the authority for its answer now instead of waiting for the hourly check. */
  check(id: string): Promise<Submission> {
    return this.http.post(`${this.path(id)}/check`);
  }

  /** Every filing pathway and whether this workspace has credentials for it. Client admins only. */
  pathways(): Promise<Paginated<SubmissionPathway>> {
    return this.http.getPage('/submission-credentials');
  }

  /** Sets or replaces the workspace's credentials for a pathway. */
  saveCredentials(pathway: string, credentials: SubmissionCredentials): Promise<SubmissionPathway> {
    return this.http.put(`/submission-credentials/${encodeURIComponent(pathway)}`, credentials);
  }

  private path(id: string): string {
    return `/submissions/${encodeURIComponent(id)}`;
  }
}
