import type {
  AccessChannel,
  AccessLevel,
  AccessLogEntry,
  Member,
  NewMember,
  PageQuery,
  Paginated,
  Workspace,
  WorkspaceChanges,
} from '../types';
import { Resource } from './Resource';

export type AccessLogQuery = PageQuery & {
  channel?: AccessChannel;
  decision?: AccessLogEntry['decision'];
  /** A batch, crate or actor code. */
  subject?: string;
};

export class WorkspaceResource extends Resource {
  /** The signed-in member's workspace and its settings. */
  settings(): Promise<Workspace> {
    return this.http.get('/workspace');
  }

  /** Client admins only; the status stays with the platform team. */
  update(changes: Omit<WorkspaceChanges, 'status'>): Promise<Workspace> {
    return this.http.patch('/workspace', changes);
  }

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
