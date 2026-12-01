import type { Actor, ActorSummary, Origin, PageQuery, Paginated } from '../types';
import { Resource } from './Resource';

export class ActorsResource extends Resource {
  list(query: PageQuery & { search?: string } = {}): Promise<Paginated<Actor>> {
    return this.http.getPage('/actors', query);
  }

  summary(): Promise<ActorSummary> {
    return this.http.get('/actors/summary');
  }
}

export class OriginsResource extends Resource {
  list(query: PageQuery = {}): Promise<Paginated<Origin>> {
    return this.http.getPage('/origins', query);
  }
}
