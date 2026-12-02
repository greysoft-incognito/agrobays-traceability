import type {
  AccessChannel,
  AccessLevel,
  AccessLogEntry,
  Member,
  NewMember,
  PageQuery,
  Paginated,
} from '../types';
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

  /** Adds someone by email or phone; a person without an account gets one. */
  addMember(member: NewMember): Promise<Member> {
    return this.http.post('/members', member);
  }

  changeAccess(id: string, accessLevel: AccessLevel): Promise<Member> {
    return this.http.patch(`/members/${encodeURIComponent(id)}`, { access_level: accessLevel });
  }

  /** Takes the member out of this workspace; their account stays. */
  removeMember(id: string): Promise<null> {
    return this.http.delete(`/members/${encodeURIComponent(id)}`);
  }

  accessLog(query: AccessLogQuery = {}): Promise<Paginated<AccessLogEntry>> {
    return this.http.getPage('/access-logs', query);
  }
}
