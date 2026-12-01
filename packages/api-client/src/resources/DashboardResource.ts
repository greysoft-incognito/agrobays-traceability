import type { DashboardSummary } from '../types';
import { Resource } from './Resource';

export class DashboardResource extends Resource {
  summary(): Promise<DashboardSummary> {
    return this.http.get('/dashboard');
  }
}
