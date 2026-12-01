import type {
  CommodityTemplate,
  NewWorkspace,
  Paginated,
  Workspace,
  WorkspaceChanges,
  WorkspaceQuery,
} from '../types';
import { Resource } from './Resource';

/** Client workspaces, for the platform team. */
export class WorkspacesResource extends Resource {
  list(query: WorkspaceQuery = {}): Promise<Paginated<Workspace>> {
    return this.http.getPage('/admin/workspaces', query);
  }

  find(id: string): Promise<Workspace> {
    return this.http.get(`/admin/workspaces/${encodeURIComponent(id)}`);
  }

  /** Sets up the workspace with its starter commodity, profiles and first admin. */
  create(workspace: NewWorkspace): Promise<Workspace> {
    return this.http.post('/admin/workspaces', workspace);
  }

  update(id: string, changes: WorkspaceChanges): Promise<Workspace> {
    return this.http.put(`/admin/workspaces/${encodeURIComponent(id)}`, changes);
  }

  enableProfile(id: string, profile: string, active = false): Promise<Workspace> {
    return this.http.post(`/admin/workspaces/${encodeURIComponent(id)}/profiles`, { profile, active });
  }

  commodityTemplates(): Promise<Paginated<CommodityTemplate>> {
    return this.http.getPage('/admin/commodity-templates');
  }
}
