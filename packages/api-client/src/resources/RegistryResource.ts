import { RegistryMapper } from '../mappers/RegistryMapper';
import type {
  ActorChanges,
  Fact,
  FactSubject,
  NewActor,
  NewFact,
  NewOrigin,
  NewSite,
  Site,
  SiteKind,
  Actor,
  ActorSummary,
  ActorType,
  ApiActor,
  ApiActorSummary,
  ApiOrigin,
  Origin,
  PageQuery,
  Paginated,
  VerificationStatus,
} from '../types';
import { Resource } from './Resource';

const mapper = new RegistryMapper();

export type ActorQuery = PageQuery & {
  search?: string;
  type?: ActorType;
  verification_status?: VerificationStatus;
};

export class ActorsResource extends Resource {
  async list(query: ActorQuery = {}): Promise<Paginated<Actor>> {
    const page = await this.http.getPage<ApiActor>('/actors', query);

    return { ...page, data: page.data.map((actor) => mapper.actor(actor)) };
  }

  async summary(): Promise<ActorSummary> {
    return mapper.actorSummary(await this.http.get<ApiActorSummary>('/actors/summary'));
  }

  /** The actor as the API sends it, with the identity block for members who may see it. */
  find(id: string): Promise<ApiActor> {
    return this.http.get(`/actors/${encodeURIComponent(id)}`);
  }

  register(actor: NewActor): Promise<ApiActor> {
    return this.http.post('/actors', actor);
  }

  update(id: string, changes: ActorChanges): Promise<ApiActor> {
    return this.http.patch(`/actors/${encodeURIComponent(id)}`, changes);
  }
}

export class SitesResource extends Resource {
  list(query: PageQuery & { kind?: SiteKind } = {}): Promise<Paginated<Site>> {
    return this.http.getPage('/sites', query);
  }

  create(site: NewSite): Promise<Site> {
    return this.http.post('/sites', site);
  }
}

export type FactQuery = PageQuery & {
  subject_type: FactSubject;
  subject_id: string;
  /** Leaves out facts a later value replaced. */
  current?: boolean;
};

export class FactsResource extends Resource {
  list(query: FactQuery): Promise<Paginated<Fact>> {
    return this.http.getPage('/facts', { ...query, current: query.current ? 1 : undefined });
  }

  record(fact: NewFact): Promise<Fact> {
    return this.http.post('/facts', fact);
  }
}

export class OriginsResource extends Resource {
  async list(query: PageQuery & { actor_id?: string } = {}): Promise<Paginated<Origin>> {
    const page = await this.http.getPage<ApiOrigin>('/origins', query);

    return { ...page, data: page.data.map((origin) => mapper.origin(origin)) };
  }

  async register(origin: NewOrigin): Promise<Origin> {
    return mapper.origin(await this.http.post<ApiOrigin>('/origins', origin));
  }
}
