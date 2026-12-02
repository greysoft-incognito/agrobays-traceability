import type { CapturedEvent, EventEnvelope, EventType, PageQuery, Paginated } from '../types';
import { Resource } from './Resource';

export type EventQuery = PageQuery & {
  type?: EventType;
  status?: 'accepted' | 'flagged';
  /** Leaves out events a correction replaced. */
  current?: boolean;
};

export class EventsResource extends Resource {
  list(query: EventQuery = {}): Promise<Paginated<CapturedEvent>> {
    return this.http.getPage('/events', { ...query, current: query.current ? 1 : undefined });
  }

  find(id: string): Promise<CapturedEvent> {
    return this.http.get(`/events/${encodeURIComponent(id)}`);
  }

  /** Records one event; sending the same id again answers with the stored event. */
  record(envelope: EventEnvelope): Promise<CapturedEvent> {
    return this.http.post('/events', envelope);
  }
}
