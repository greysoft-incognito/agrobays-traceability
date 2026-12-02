import type { PageQuery, Paginated, UsageHistory, UsageMonth } from '../types';
import { Resource } from './Resource';

/** Active field devices per month, the unit workspaces are billed on. */
export class UsageResource extends Resource {
  /** The workspace's closed months, with the month in progress as `current`. */
  history(query: PageQuery = {}): Promise<UsageHistory> {
    return this.http.getPageWith('/usage', query);
  }

  /** Every workspace's usage for one month (YYYY-MM), for platform admins. */
  month(month?: string, query: PageQuery = {}): Promise<Paginated<UsageMonth>> {
    return this.http.getPage('/admin/usage', { ...query, month });
  }
}
