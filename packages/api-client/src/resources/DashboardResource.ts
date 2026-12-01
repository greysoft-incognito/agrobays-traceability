import type { DashboardSummary } from '../types';
import { Resource } from './Resource';

export class DashboardResource extends Resource {
  /** Week figures for the command center; `week` (YYYY-MM-DD) picks the week containing that day. */
  summary(query: { week?: string } = {}): Promise<DashboardSummary> {
    return this.http.get('/dashboard', query);
  }
}
