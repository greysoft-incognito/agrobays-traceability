import type { AttentionItem } from '@agrobays/api-client';

/** Single place that turns domain references into app URLs. */
export const routes = {
  home: '/',
  login: '/login',
  signUp: '/signup',
  waiting: '/waiting',
  genealogy: (code: string, view?: 'buyer') =>
    `/genealogy/${encodeURIComponent(code)}${view ? `?view=${view}` : ''}`,
  registry: (tab: 'actors' | 'origins' | 'sites' = 'actors') => `/registry?tab=${tab}`,
  actor: (id: string) => `/registry/actors/${encodeURIComponent(id)}`,
  newActor: '/registry/actors/new',
  newSite: '/registry/sites/new',
  newOrigin: (actor?: string) =>
    actor ? `/registry/origins/new?actor=${encodeURIComponent(actor)}` : '/registry/origins/new',
  validation: (batch?: string) =>
    batch ? `/validation?batch=${encodeURIComponent(batch)}` : '/validation',
  documents: (id?: string) => (id ? `/documents?doc=${encodeURIComponent(id)}` : '/documents'),
  review: (event?: string) => (event ? `/review?event=${encodeURIComponent(event)}` : '/review'),
  profiles: '/profiles',
  access: '/access',
  inviteMember: '/access/invite',
  settings: (group?: string) => (group ? `/settings/${encodeURIComponent(group)}` : '/settings'),
  attachment: (id: string) => `/attachments/${encodeURIComponent(id)}`,
  workspaces: (query: { search?: string; status?: string; page?: number } = {}) => {
    const search = new URLSearchParams(
      Object.entries(query).flatMap(([key, value]) => (value ? [[key, String(value)]] : [])),
    ).toString();

    return `/admin/workspaces${search ? `?${search}` : ''}`;
  },
  workspace: (id: string) => `/admin/workspaces/${encodeURIComponent(id)}`,
  newWorkspace: '/admin/workspaces/new',
  invites: (query: { kind?: string; status?: string; search?: string; batch?: string; page?: number } = {}) => {
    const search = new URLSearchParams(
      Object.entries(query).flatMap(([key, value]) => (value ? [[key, String(value)]] : [])),
    ).toString();

    return `/admin/invites${search ? `?${search}` : ''}`;
  },
  newInvites: (kind: 'email' | 'code' = 'email') => `/admin/invites/new?kind=${kind}`,
  usage: (page?: number) => (page && page > 1 ? `/usage?page=${page}` : '/usage'),
  platformUsage: (month?: string, page?: number) => {
    const query = new URLSearchParams(
      Object.entries({ month, page: page && page > 1 ? String(page) : undefined }).flatMap(([key, value]) =>
        value ? [[key, value]] : [],
      ),
    ).toString();

    return `/admin/usage${query ? `?${query}` : ''}`;
  },
  workspaceSetup: (tab?: 'commodities' | 'fields' | 'filing') =>
    tab ? `/workspace?tab=${tab}` : '/workspace',
  newCommodity: '/workspace/commodities/new',
  commodity: (key: string) => `/workspace/commodities/${encodeURIComponent(key)}`,
  newField: '/workspace/fields/new',
  field: (key: string) => `/workspace/fields/${encodeURIComponent(key)}`,
  submissions: (query: { status?: string; page?: number; filed?: string } = {}) => {
    const search = new URLSearchParams(
      Object.entries(query).flatMap(([key, value]) => (value ? [[key, String(value)]] : [])),
    ).toString();

    return `/submissions${search ? `?${search}` : ''}`;
  },
  fileDocument: (id: string) => `/documents/${encodeURIComponent(id)}/file`,
  filingCredentials: (pathway: string) => `/workspace/filing/${encodeURIComponent(pathway)}`,
  templates: (key?: string, notice?: string) => {
    const query = new URLSearchParams(
      Object.entries({ template: key, notice }).flatMap(([name, value]) =>
        value ? [[name, value]] : [],
      ),
    ).toString();

    return `/admin/templates${query ? `?${query}` : ''}`;
  },
  messages: (key?: string, notice?: string) => {
    const query = new URLSearchParams(
      Object.entries({ message: key, notice }).flatMap(([name, value]) => (value ? [[name, value]] : [])),
    ).toString();

    return `/admin/messages${query ? `?${query}` : ''}`;
  },
  templateImage: (key: string, field: string, version?: string | null) =>
    `/admin/templates/${encodeURIComponent(key)}/images/${encodeURIComponent(field)}${version ? `?v=${encodeURIComponent(version)}` : ''}`,
  publicCrate: (code: string) => `/c/${encodeURIComponent(code)}`,

  attention(item: AttentionItem): string {
    switch (item.link.screen) {
      case 'actor':
        return routes.registry('actors');
      case 'origin':
        return routes.registry('origins');
      case 'validation':
        return routes.validation(item.link.ref);
      case 'access':
        return routes.access;
    }
  },
};
