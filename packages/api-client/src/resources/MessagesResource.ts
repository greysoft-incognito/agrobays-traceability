import type { MessageChanges, MessageTemplate, Paginated } from '../types';
import { Resource } from './Resource';

/** The emails and SMS the platform sends, which platform admins reword and reset. */
export class MessagesResource extends Resource {
  list(): Promise<Paginated<MessageTemplate>> {
    return this.http.getPage('/admin/configurations/notifications/templates');
  }

  find(key: string): Promise<MessageTemplate> {
    return this.http.get(this.path(key));
  }

  update(key: string, changes: MessageChanges): Promise<MessageTemplate> {
    return this.http.put(this.path(key), changes);
  }

  reset(key: string): Promise<MessageTemplate> {
    return this.http.delete(this.path(key));
  }

  private path(key: string): string {
    return `/admin/configurations/notifications/templates/${encodeURIComponent(key)}`;
  }
}
