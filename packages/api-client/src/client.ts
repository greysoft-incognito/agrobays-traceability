import { HttpClient, type HttpClientOptions } from './http';
import { AttachmentsResource } from './resources/AttachmentsResource';
import { AuthResource } from './resources/AuthResource';
import { BatchesResource } from './resources/BatchesResource';
import { CommoditiesResource } from './resources/CommoditiesResource';
import { ConfigurationsResource } from './resources/ConfigurationsResource';
import { DashboardResource } from './resources/DashboardResource';
import { DocumentsResource } from './resources/DocumentsResource';
import { EventsResource } from './resources/EventsResource';
import { InvitesResource } from './resources/InvitesResource';
import { MessagesResource } from './resources/MessagesResource';
import { ProfilesResource } from './resources/ProfilesResource';
import { PublicResource } from './resources/PublicResource';
import {
  ActorsResource,
  FactsResource,
  OriginsResource,
  SitesResource,
} from './resources/RegistryResource';
import { SubmissionsResource } from './resources/SubmissionsResource';
import { TemplatesResource } from './resources/TemplatesResource';
import { UsageResource } from './resources/UsageResource';
import { ValidationResource } from './resources/ValidationResource';
import { WorkspaceResource } from './resources/WorkspaceResource';
import { WorkspacesResource } from './resources/WorkspacesResource';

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
  readonly commodities: CommoditiesResource;
  readonly events: EventsResource;
  readonly validation: ValidationResource;
  readonly documents: DocumentsResource;
  readonly profiles: ProfilesResource;
  readonly workspace: WorkspaceResource;
  readonly workspaces: WorkspacesResource;
  readonly invites: InvitesResource;
  readonly public: PublicResource;
  readonly configurations: ConfigurationsResource;
  readonly usage: UsageResource;
  readonly submissions: SubmissionsResource;
  readonly templates: TemplatesResource;
  readonly messages: MessagesResource;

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
    this.commodities = new CommoditiesResource(this.http);
    this.events = new EventsResource(this.http);
    this.validation = new ValidationResource(this.http);
    this.documents = new DocumentsResource(this.http);
    this.profiles = new ProfilesResource(this.http);
    this.workspace = new WorkspaceResource(this.http);
    this.workspaces = new WorkspacesResource(this.http);
    this.invites = new InvitesResource(this.http);
    this.public = new PublicResource(this.http);
    this.configurations = new ConfigurationsResource(this.http);
    this.usage = new UsageResource(this.http);
    this.submissions = new SubmissionsResource(this.http);
    this.templates = new TemplatesResource(this.http);
    this.messages = new MessagesResource(this.http);
  }
}
