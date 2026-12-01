import { HttpClient, type HttpClientOptions } from './http';
import { AttachmentsResource } from './resources/AttachmentsResource';
import { AuthResource } from './resources/AuthResource';
import { BatchesResource } from './resources/BatchesResource';
import { ConfigurationsResource } from './resources/ConfigurationsResource';
import { DashboardResource } from './resources/DashboardResource';
import { DocumentsResource } from './resources/DocumentsResource';
import { EventsResource } from './resources/EventsResource';
import { ProfilesResource } from './resources/ProfilesResource';
import { PublicResource } from './resources/PublicResource';
import {
  ActorsResource,
  FactsResource,
  OriginsResource,
  SitesResource,
} from './resources/RegistryResource';
import { ValidationResource } from './resources/ValidationResource';
import { WorkspaceResource } from './resources/WorkspaceResource';

export class AgrobaysClient {
  readonly http: HttpClient;
  readonly auth: AuthResource;
  readonly attachments: AttachmentsResource;
  readonly dashboard: DashboardResource;
  readonly actors: ActorsResource;
  readonly origins: OriginsResource;
  readonly sites: SitesResource;
  readonly facts: FactsResource;
  readonly batches: BatchesResource;
  readonly events: EventsResource;
  readonly validation: ValidationResource;
  readonly documents: DocumentsResource;
  readonly profiles: ProfilesResource;
  readonly workspace: WorkspaceResource;
  readonly public: PublicResource;
  readonly configurations: ConfigurationsResource;

  constructor(options: HttpClientOptions) {
    this.http = new HttpClient(options);
    this.auth = new AuthResource(this.http);
    this.attachments = new AttachmentsResource(this.http);
    this.dashboard = new DashboardResource(this.http);
    this.actors = new ActorsResource(this.http);
    this.origins = new OriginsResource(this.http);
    this.sites = new SitesResource(this.http);
    this.facts = new FactsResource(this.http);
    this.batches = new BatchesResource(this.http);
    this.events = new EventsResource(this.http);
    this.validation = new ValidationResource(this.http);
    this.documents = new DocumentsResource(this.http);
    this.profiles = new ProfilesResource(this.http);
    this.workspace = new WorkspaceResource(this.http);
    this.public = new PublicResource(this.http);
    this.configurations = new ConfigurationsResource(this.http);
  }
}
