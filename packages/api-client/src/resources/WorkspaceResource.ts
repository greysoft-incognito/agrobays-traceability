import type { AccessChannel, AccessLogEntry, Member, PageQuery, Paginated } from '../types';
import { Resource } from './Resource';

export type AccessLogQuery = PageQuery & {
  channel?: AccessChannel;
  decision?: AccessLogEntry['decision'];
  /** A batch, crate or actor code. */
  subject?: string;
};

export class WorkspaceResource extends Resource {
  members(query: PageQuery = {}): Promise<Paginated<Member>> {
    return this.http.getPage('/members', query);
  }

  accessLog(query: AccessLogQuery = {}): Promise<Paginated<AccessLogEntry>> {
    return this.http.getPage('/access-logs', query);
  }
}
