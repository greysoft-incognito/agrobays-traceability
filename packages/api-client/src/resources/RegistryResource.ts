import { RegistryMapper } from '../mappers/RegistryMapper';
import type {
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
}

export class OriginsResource extends Resource {
  async list(query: PageQuery = {}): Promise<Paginated<Origin>> {
    const page = await this.http.getPage<ApiOrigin>('/origins', query);

    return { ...page, data: page.data.map((origin) => mapper.origin(origin)) };
  }
}
