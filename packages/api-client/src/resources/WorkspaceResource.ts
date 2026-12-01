import type { AccessLogEntry, Member, PageQuery, Paginated } from '../types';
import { Resource } from './Resource';

export class WorkspaceResource extends Resource {
  members(query: PageQuery = {}): Promise<Paginated<Member>> {
    return this.http.getPage('/members', query);
  }

  accessLog(query: PageQuery = {}): Promise<Paginated<AccessLogEntry>> {
    return this.http.getPage('/access-logs', query);
  }
}
