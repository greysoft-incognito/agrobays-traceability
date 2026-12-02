import type { FetchLike } from '../http';
import { ATTACHMENT_MAX_BYTES, ATTACHMENT_TYPES } from '../resources/AttachmentsResource';
import type {
  AccessLevel,
  ApiActor,
  ApiOrigin,
  Fact,
  Site,
  CapturedEvent,
  ConfigurationEntry,
  Envelope,
  GenealogyView,
  Member,
  TraceDocument,
  User,
  Attachment,
  Workspace,
  WorkspaceStatus,
  Commodity,
  DictionaryKey,
  UsageMonth,
  Submission,
  SubmissionPathway,
  SignupInvite,
} from '../types';
import * as fx from './fixtures';
import { MockPdf } from './MockPdf';
import { MockMessages } from './MockMessages';
import { MockTemplates } from './MockTemplates';

type Context = {
  params: string[];
  query: URLSearchParams;
  body: Record<string, unknown>;
  /** Set for multipart requests such as uploads. */
  form: FormData | null;
  user: User | null;
  token: string | null;
};

type Handler = (ctx: Context) => Response | Promise<Response>;

type RouteOptions = {
  auth?: boolean;
  /** Only client admins and operators may call the route; others get 403. */
  staffOnly?: boolean;
  /** Only platform admins may call the route; others get 403. */
  platformOnly?: boolean;
};

type Route = Required<RouteOptions> & {
  method: string;
  pattern: RegExp;
  handler: Handler;
};

const MAX_PER_PAGE = 100;

/**
 * In-memory stand-in for the Laravel API. It answers the same paths with the same
 * envelope, so the app exercises its real request code while the API is being built.
 */
export class MockApi {
  private readonly routes: Route[] = [];

  constructor(private readonly prefix = '/api/v1') {
    this.registerRoutes();
  }

  /** A fetch-compatible function that routes requests to this mock. */
  get fetch(): FetchLike {
    return async (input, init) => this.handle(input, init);
  }

  /** Settings saved through the mock, kept for the life of the process. */
  private readonly configurations: ConfigurationEntry[] = structuredClone(fx.configurations);

  /** Workspace members as added, changed and removed through the mock. */
  private readonly members: Member[] = structuredClone(fx.members);

  /** Registry records as registered and edited through the mock. */
  private readonly actors: ApiActor[] = structuredClone(fx.actors);
  private readonly sites: Site[] = structuredClone(fx.sites);
  private readonly facts: Fact[] = structuredClone(fx.facts);
  private readonly attachments: { meta: Attachment; bytes: ArrayBuffer }[] = [MockApi.sampleAttachment()];
  private readonly origins: ApiOrigin[] = structuredClone(fx.origins);

  /** Events as captured and corrected through the mock. */
  private readonly events: CapturedEvent[] = structuredClone(fx.events);

  /** Tokens signed out through the mock, which it no longer accepts. */
  private readonly revoked = new Set<string>();
  private readonly workspaces: Workspace[] = structuredClone(fx.workspaces);

  /** Sign-up invites as sent, generated and withdrawn through the mock. */
  private readonly invites: SignupInvite[] = structuredClone(fx.signupInvites);
  private readonly commodities: Commodity[] = structuredClone(fx.commodities);
  private readonly dictionary: DictionaryKey[] = structuredClone(fx.dictionary);
  private readonly submissions: Submission[] = structuredClone(fx.submissions);
  private readonly pathways: SubmissionPathway[] = structuredClone(fx.submissionPathways);
  private readonly users: (User & { password: string })[] = structuredClone(fx.users);
  private readonly templates = new MockTemplates();
  private readonly messages = new MockMessages();

  private static sampleAttachment(): { meta: Attachment; bytes: ArrayBuffer } {
    const bytes = Uint8Array.from(atob(fx.samplePhoto.base64), (char) => char.charCodeAt(0));

    return {
      bytes: bytes.buffer,
      meta: {
        id: fx.samplePhoto.id,
        event_id: fx.samplePhoto.event_id,
        name: fx.samplePhoto.name,
        mime: 'image/png',
        size: bytes.byteLength,
        sha256: 'sample',
        uploaded_by: 1,
        created_at: '2026-11-28T08:40:00+01:00',
        download_url: `/attachments/${fx.samplePhoto.id}/download`,
      },
    };
  }

  /** A fresh token per sign-in, so signing out one session leaves the others working. */
  static tokenFor(user: Pick<User, 'id'>): string {
    return `mock.${user.id}.${crypto.randomUUID()}`;
  }

  private async handle(input: string, init: RequestInit = {}): Promise<Response> {
    const url = new URL(input, 'http://mock.local');
    const method = (init.method ?? 'GET').toUpperCase();
    const path = url.pathname.startsWith(this.prefix)
      ? url.pathname.slice(this.prefix.length)
      : url.pathname;

    const route = this.routes.find((candidate) => {
      return candidate.method === method && candidate.pattern.test(path);
    });

    if (!route) {
      return this.error(404, 'Not found.');
    }

    const headers = new Headers(init.headers);
    const token = headers.get('Authorization')?.replace(/^Bearer\s+/i, '') ?? null;
    const user = this.userFrom(token);

    if (route.auth && !user) {
      return this.error(401, 'Unauthenticated.');
    }

    if (route.auth && user && !user.tenant && path !== '/auth/logout') {
      return this.error(403, 'You do not have access to this workspace.');
    }

    if ((route.staffOnly && !this.isStaff(user)) || (route.platformOnly && !user?.platform_admin)) {
      return this.error(403, 'This action is unauthorized.');
    }

    const params = (path.match(route.pattern) ?? []).slice(1).map(decodeURIComponent);
    const body = typeof init.body === 'string' ? (JSON.parse(init.body) as Record<string, unknown>) : {};

    const form = init.body instanceof FormData ? init.body : null;

    return route.handler({ params, query: url.searchParams, body, form, user, token });
  }

  private userFrom(token: string | null): User | null {
    const match = token && !this.revoked.has(token) ? this.users.find((user) => token.startsWith(`mock.${user.id}.`)) : undefined;

    if (!match) {
      return null;
    }

    const { password: _password, ...user } = match;

    return user;
  }

  private on(method: string, path: string, handler: Handler, { auth = true, staffOnly = false, platformOnly = false }: RouteOptions = {}): void {
    const pattern = new RegExp(`^${path.replace(/:[a-z_]+/g, '([^/]+)')}$`);

    this.routes.push({ method, pattern, auth, staffOnly, platformOnly, handler });
  }

  private registerRoutes(): void {
    this.on('POST', '/auth/login', ({ body }) => this.login(body), { auth: false });
    this.on('GET', '/auth/me', ({ user }) => this.ok(user));
    this.on('GET', '/auth/register/status', () => this.ok({ open: this.registrationOpen() }), { auth: false });
    this.on('POST', '/auth/register', ({ body }) => this.register(body), { auth: false });
    this.on('GET', '/auth/invites/:code', ({ params }) => this.lookupInvite(params[0]!), { auth: false });

    this.on('GET', '/admin/invites', ({ query }) => this.page(this.findInvites(query), query), { platformOnly: true });
    this.on('POST', '/admin/invites/emails', ({ body, user }) => this.inviteEmails(body, user), { platformOnly: true });
    this.on('POST', '/admin/invites/codes', ({ body, user }) => this.generateCodes(body, user), { platformOnly: true });
    this.on('POST', '/admin/invites/revoke', ({ body }) => this.revokeInvites(body), { platformOnly: true });
    this.on('POST', '/admin/invites/:id/resend', ({ params }) => this.resendInvite(Number(params[0])), { platformOnly: true });
    this.on('POST', '/auth/logout', ({ token }) => {
      if (token) {
        this.revoked.add(token);
      }

      return this.ok(null, 'Logged out.');
    });

    this.on('GET', '/dashboard', ({ user }) =>
      this.ok(this.isBuyer(user) ? { ...fx.dashboard, attention: fx.dashboard.attention.map(fx.withActorCodes) } : fx.dashboard),
    );

    this.on('GET', '/actors/summary', () => {
      const byStatus: Record<string, number> = {};
      const byType: Record<string, number> = {};

      for (const actor of this.actors) {
        byStatus[actor.verification_status] = (byStatus[actor.verification_status] ?? 0) + 1;
        byType[actor.type] = (byType[actor.type] ?? 0) + 1;
      }

      return this.ok({ total: this.actors.length, by_type: byType, by_verification_status: byStatus });
    });
    this.on('GET', '/actors', ({ query, user }) => {
      const search = query.get('search')?.toLowerCase() ?? '';
      const rows = this.actors
        .filter((actor) => !search || `${actor.code} ${actor.pseudonym}`.toLowerCase().includes(search))
        .map(({ identity, ...actor }) => (this.isBuyer(user) ? actor : { ...actor, identity }));

      return this.page(rows, query);
    });
    this.on('GET', '/actors/:id', ({ params, user }) => {
      const actor = this.actors.find((candidate) => candidate.id === params[0]);

      if (!actor) {
        return this.error(404, 'Actor not found.');
      }

      const { identity, ...rest } = actor;

      return this.ok(this.isStaff(user) ? actor : rest);
    });
    this.on('POST', '/actors', ({ body }) => this.registerActor(body), { staffOnly: true });
    this.on('PATCH', '/actors/:id', ({ params, body }) => this.updateActor(params[0]!, body), { staffOnly: true });
    this.on('GET', '/origins', ({ query }) =>
      this.page(
        this.origins.filter(
          (origin) => !query.get('actor_id') || origin.actor_id === query.get('actor_id'),
        ),
        query,
      ),
    );
    this.on('POST', '/origins', ({ body }) => this.registerOrigin(body), { staffOnly: true });

    this.on('GET', '/sites', ({ query }) =>
      this.page(
        this.sites.filter((site) => !query.get('kind') || site.kind === query.get('kind')),
        query,
      ),
    );
    this.on('POST', '/sites', ({ body }) => this.createSite(body), { staffOnly: true });

    this.on('POST', '/attachments', ({ form, user }) =>
      user?.access_level === 'buyer_auditor' ? this.error(403, 'This action is unauthorized.') : this.storeAttachment(form, user),
    );
    this.on('GET', '/attachments', ({ query, user }) =>
      user?.access_level === 'buyer_auditor'
        ? this.error(403, 'This action is unauthorized.')
        : this.page(
            this.attachments.map(({ meta }) => meta).filter((meta) => !query.get('event_id') || meta.event_id === query.get('event_id')),
            query,
          ),
    );
    this.on('GET', '/attachments/:id/download', ({ params, user }) =>
      user?.access_level === 'buyer_auditor' ? this.error(403, 'This action is unauthorized.') : this.attachmentFile(params[0]!),
    );
    this.on('GET', '/facts', ({ query, user }) => {
      if (query.get('subject_type') === 'actor' && !this.isStaff(user)) {
        return this.error(403, 'Facts about people are visible to workspace managers only.');
      }

      const rows = this.facts
        .filter((fact) => fact.subject_type === query.get('subject_type') && fact.subject_id === query.get('subject_id'))
        .filter((fact, index, all) => query.get('current') !== '1' || all.findIndex((other) => other.key === fact.key) === index);

      return this.page(rows, query);
    });
    this.on('POST', '/facts', ({ body, user }) => this.recordFact(body, user));

    this.on('GET', '/batches/:code/genealogy', ({ params, query, user }) => {
      const view = this.isBuyer(user) ? 'buyer' : ((query.get('view') ?? 'full') as GenealogyView);
      const genealogy = fx.genealogyFor(params[0]!, view);

      return genealogy ? this.ok(genealogy) : this.error(404, 'Batch not found.');
    });
    this.on('GET', '/batches/:code/events', ({ params, query }) => {
      const events = fx.batchEvents[params[0]!];

      if (!events) {
        return this.error(404, 'Batch not found.');
      }

      return this.page(events, query);
    });

    this.on('GET', '/events', ({ query, user }) => {
      const rows = this.events
        .filter((event) => !query.get('status') || event.status === query.get('status'))
        .filter((event) => !query.get('type') || event.type === query.get('type'))
        .filter((event) => query.get('current') !== '1' || !event.superseded_by)
        .map((event) => (this.isStaff(user) ? event : { ...event, payload: null }));

      return this.page(rows, query);
    });
    this.on('GET', '/events/:id', ({ params, user }) => {
      const event = this.events.find((candidate) => candidate.id === params[0]);

      if (!event) {
        return this.error(404, 'Event not found.');
      }

      return this.ok(this.isStaff(user) ? event : { ...event, payload: null });
    });
    this.on('POST', '/events', ({ body, user }) => this.recordEvent(body, user));

    this.on('GET', '/validation-runs/lots', ({ query }) => this.page(fx.lotValidations, query), { staffOnly: true });
    this.on('GET', '/validation-runs/latest', ({ query }) => {
      const run = fx.validationRuns[query.get('batch_code') ?? ''];

      return run ? this.ok(run) : this.error(404, 'No validation run for this batch.');
    }, { staffOnly: true });
    this.on('POST', '/validation-runs', ({ body }) => {
      const run = fx.validationRuns[String(body.batch_code ?? '')];

      if (!run) {
        return this.error(422, 'The given data was invalid.', {
          batch_code: ['No batch with this code exists in this workspace.'],
        });
      }

      return this.ok({ ...run, checked_at: new Date().toISOString() }, 'Validation complete.', 201);
    }, { staffOnly: true });

    this.on('GET', '/documents', ({ query }) => {
      const rows = fx.documents.map(({ id, number, batch_code, type_label, issued_at }) => ({
        id,
        number,
        batch_code,
        type_label,
        issued_at,
      }));

      return this.page(rows, query);
    });
    this.on('GET', '/documents/:id', ({ params }) => {
      const document = fx.documents.find((doc) => doc.id === params[0]);

      return document ? this.ok(document) : this.error(404, 'Document not found.');
    });
    this.on('POST', '/documents', ({ body }) => {
      const run = Object.values(fx.validationRuns).find((r) => r.id === body.validation_run_id);

      if (!run || run.status !== 'met') {
        return this.error(422, 'The given data was invalid.', {
          validation_run_id: ['Only a run with every requirement met can produce a certificate.'],
        });
      }

      return this.ok(fx.documents[0], 'Certificate generated.', 201);
    }, { staffOnly: true });
    this.on('GET', '/documents/:id/download', ({ params, query }) => {
      const document = fx.documents.find((doc) => doc.id === params[0]);

      if (!document) {
        return this.error(404, 'Document not found.');
      }

      const format = query.get('format') ?? 'json';

      if (!(format in document.downloads)) {
        return this.error(422, 'The given data was invalid.', { format: ['This document has no such format.'] });
      }

      if (format === 'csv') {
        return this.csv(document);
      }

      return format === 'pdf' ? this.pdf(document) : this.file(document);
    });

    this.on('GET', '/submissions', ({ query }) => {
      const status = query.get('status');
      const document = query.get('document_id');
      const rows = this.sendQueued().filter(
        (submission) => (!status || submission.status === status) && (!document || submission.document_id === document),
      );

      return this.page(rows, query);
    }, { staffOnly: true });
    this.on('GET', '/submissions/:id', ({ params }) => this.withSubmission(params[0]!, (submission) => this.ok(submission)), { staffOnly: true });
    this.on('POST', '/documents/:id/submissions', ({ params, body }) => this.fileDocument(params[0]!, body), { staffOnly: true });
    this.on('POST', '/submissions/:id/retry', ({ params }) => this.withSubmission(params[0]!, (submission) => {
      if (submission.status !== 'failed') {
        return this.error(422, 'Only a failed filing can be sent again.', { submission: ['Only a failed filing can be sent again.'] });
      }

      Object.assign(submission, { status: 'queued', detail: null });

      return this.ok(submission, 'Filing queued again.', 202);
    }), { staffOnly: true });
    this.on('POST', '/submissions/:id/check', ({ params }) => this.withSubmission(params[0]!, (submission) => {
      if (submission.status === 'submitted') {
        const serial = submission.document_number.slice(-6);

        Object.assign(submission, {
          status: 'available',
          reference_number: `26NGQ${serial}`,
          verification_number: `VN${serial}A7`,
          detail: 'Available',
        });
      }

      submission.checked_at = new Date().toISOString();

      return this.ok(submission);
    }), { staffOnly: true });
    this.on('GET', '/submission-credentials', ({ query, user }) =>
      user?.access_level === 'client_admin' ? this.page(this.pathways, query) : this.error(403, 'This action is unauthorized.'),
    );
    this.on('PUT', '/submission-credentials/:pathway', ({ params, body, user }) =>
      user?.access_level === 'client_admin' ? this.saveCredentials(params[0]!, body) : this.error(403, 'This action is unauthorized.'),
    );

    this.on('GET', '/profiles', ({ query }) => this.page(fx.profiles, query));
    this.on('GET', '/profile-versions/:id', ({ params }) => {
      const version = fx.profileVersions.find((candidate) => candidate.id === params[0]);

      return version ? this.ok(version) : this.error(404, 'Profile version not found.');
    });
    this.on('GET', '/data-dictionary', ({ query }) => this.page(this.dictionary, query));
    this.on('POST', '/data-dictionary', ({ body }) => this.addDictionaryKey(body), { staffOnly: true });
    this.on('PATCH', '/data-dictionary/:key', ({ params, body }) => this.updateDictionaryKey(params[0]!, body), { staffOnly: true });
    this.on('GET', '/commodities', ({ query }) => this.page(this.commodities, query));
    this.on('POST', '/commodities', ({ body }) => this.saveCommodity(body), { staffOnly: true });
    this.on('PATCH', '/commodities/:key', ({ params, body }) => {
      const commodity = this.commodities.find((candidate) => candidate.key === params[0]);

      return commodity ? this.saveCommodity(body, commodity) : this.error(404, 'Not found.');
    }, { staffOnly: true });
    this.on('GET', '/usage', ({ query, user }) => {
      if (user?.access_level !== 'client_admin') {
        return this.error(403, 'This action is unauthorized.');
      }

      const [current, ...closed] = fx.usage;
      return this.json(200, { ...this.pageOf(closed, query), current } as Envelope<UsageMonth[]>);
    });
    this.on('GET', '/admin/usage', ({ query }) => this.page(this.usageFor(query.get('month') ?? '2026-12'), query), {
      platformOnly: true,
    });
    this.on('GET', '/workspace', () => this.ok(this.ownWorkspace()), { staffOnly: true });
    this.on('PATCH', '/workspace', ({ body, user }) => this.updateOwnWorkspace(body, user), { staffOnly: true });

    this.on('GET', '/members', ({ query }) => this.page(this.members, query), { staffOnly: true });
    this.on('POST', '/members', ({ body, user }) => this.addMember(body, user), { staffOnly: true });
    this.on('PATCH', '/members/:user', ({ params, body, user }) => this.changeAccess(params[0]!, body, user), { staffOnly: true });
    this.on('DELETE', '/members/:user', ({ params, user }) => this.removeMember(params[0]!, user), { staffOnly: true });
    this.on('GET', '/access-logs', ({ query }) => this.page(fx.accessLog, query));

    this.on('GET', '/admin/configurations', () => this.ok(this.configurations), { platformOnly: true });
    this.on('POST', '/admin/configurations', ({ body }) => this.saveConfigurations(body), { platformOnly: true });
    this.on('GET', '/admin/commodity-templates', ({ query }) => this.page(fx.commodityTemplates, query), { platformOnly: true });
    this.on('GET', '/admin/workspaces', ({ query }) => this.page(this.findWorkspaces(query), query), { platformOnly: true });
    this.on('POST', '/admin/workspaces', ({ body }) => this.createWorkspace(body), { platformOnly: true });
    this.on('GET', '/admin/workspaces/:id', ({ params }) => this.withWorkspace(params[0]!, (workspace) => this.ok(workspace)), {
      platformOnly: true,
    });
    this.on('PUT', '/admin/workspaces/:id', ({ params, body }) => this.withWorkspace(params[0]!, (workspace) => this.updateWorkspace(workspace, body)), {
      platformOnly: true,
    });
    this.on('POST', '/admin/workspaces/:id/profiles', ({ params, body }) => this.withWorkspace(params[0]!, (workspace) => this.enableProfile(workspace, body)), {
      platformOnly: true,
    });

    this.on('GET', '/public/templates/:key', ({ params }) => {
      const text = this.templates.publicText(params[0]!);

      return text ? this.ok(text) : this.error(404, 'Unknown template.');
    }, { auth: false });
    this.on('GET', '/admin/configurations/notifications/templates', ({ query }) => this.page(this.messages.all(), query), {
      platformOnly: true,
    });
    this.on('GET', '/admin/configurations/notifications/templates/:key', ({ params }) =>
      this.messages.has(params[0]!) ? this.ok(this.messages.get(params[0]!)) : this.error(404, 'Not found.'), { platformOnly: true });
    this.on('PUT', '/admin/configurations/notifications/templates/:key', ({ params, body }) => {
      if (!this.messages.has(params[0]!)) {
        return this.error(404, 'Not found.');
      }

      const errors = this.messages.problems(body);

      return Object.keys(errors).length
        ? this.error(422, 'The given data was invalid.', errors)
        : this.ok(this.messages.save(params[0]!, body), 'Message saved.');
    }, { platformOnly: true });
    this.on('DELETE', '/admin/configurations/notifications/templates/:key', ({ params }) =>
      this.messages.has(params[0]!) ? this.ok(this.messages.reset(params[0]!), 'Message reset to its default.') : this.error(404, 'Not found.'), {
      platformOnly: true,
    });
    this.on('GET', '/admin/templates', ({ query }) => this.page(this.templates.all(), query), { platformOnly: true });
    this.on('GET', '/admin/templates/:key', ({ params }) => this.withTemplate(params[0]!, (key) => this.ok(this.templates.get(key))), {
      platformOnly: true,
    });
    this.on('PATCH', '/admin/templates/:key', ({ params, body }) => this.withTemplate(params[0]!, (key) => {
      const fields = body.fields;

      if (!fields || typeof fields !== 'object') {
        return this.error(422, 'The given data was invalid.', { fields: ['The fields field is required.'] });
      }

      const errors = this.templates.problems(key, fields as Record<string, unknown>);

      return Object.keys(errors).length
        ? this.error(422, 'The given data was invalid.', errors)
        : this.ok(this.templates.saveText(key, fields as Record<string, unknown>), 'Template saved.');
    }), { platformOnly: true });
    this.on('DELETE', '/admin/templates/:key', ({ params }) =>
      this.withTemplate(params[0]!, (key) => this.ok(this.templates.reset(key), 'Template reset to its defaults.')), { platformOnly: true });
    this.on('GET', '/admin/templates/:key/images/:field', ({ params }) => {
      const image = this.templates.image(params[0]!, params[1]!);

      return image ? new Response(image.bytes, { headers: { 'Content-Type': image.type } }) : this.error(404, 'No image saved.');
    }, { platformOnly: true });
    this.on('POST', '/admin/templates/:key/images/:field', async ({ params, form }) => {
      const [key, field] = [params[0]!, params[1]!];
      const image = form?.get('image');

      if (!this.templates.isImageField(key, field)) {
        return this.error(404, 'Not found.');
      }

      if (!(image instanceof Blob) || !['image/jpeg', 'image/png', 'image/webp'].includes(image.type) || image.size > 2 * 1024 * 1024) {
        return this.error(422, 'The given data was invalid.', { image: ['Choose a JPEG, PNG or WebP image up to 2 MB.'] });
      }

      return this.ok(this.templates.saveImage(key, field, await image.arrayBuffer(), image.type), 'Image saved.');
    }, { platformOnly: true });
    this.on('DELETE', '/admin/templates/:key/images/:field', ({ params }) =>
      this.templates.isImageField(params[0]!, params[1]!)
        ? this.ok(this.templates.removeImage(params[0]!, params[1]!), 'Image removed.')
        : this.error(404, 'Not found.'), { platformOnly: true });
    this.on(
      'GET',
      '/public/crates/:code',
      ({ params }) => {
        const crate = fx.publicCrates[params[0]!.toUpperCase()];

        return crate ? this.ok(crate) : this.error(404, 'We could not find a crate with that code.');
      },
      { auth: false },
    );
  }

  private login(body: Record<string, unknown>): Response {
    const match = this.users.find(
      (user) => user.email === String(body.email ?? '').toLowerCase() && user.password === body.password,
    );

    if (!match) {
      return this.error(422, 'These credentials do not match our records.', {
        email: ['These credentials do not match our records.'],
      });
    }

    const { password: _password, ...user } = match;

    return this.ok({ token: MockApi.tokenFor(user), expires_at: null, abilities: '*', user }, 'Login successful.');
  }

  private registrationOpen(): boolean {
    return this.configurations.find((entry) => entry.key === 'registration_open')?.value === true;
  }

  private register(body: Record<string, unknown>): Response {
    const name = String(body.name ?? '').trim();
    const email = String(body.email ?? '').trim().toLowerCase();
    const invite = body.invite ? this.usableInvite(String(body.invite)) : null;

    if (body.invite && !invite) {
      return this.error(422, 'The given data was invalid.', { invite: [MockApi.INVALID_INVITE] });
    }

    if (!invite && !this.registrationOpen()) {
      return this.error(403, 'Sign-ups are closed. Ask an admin for an invite.');
    }

    if (invite?.kind === 'email' && invite.email !== email) {
      return this.error(422, 'The given data was invalid.', {
        email: [`This invite was sent to ${invite.email}. Sign up with that address.`],
      });
    }
    const password = String(body.password ?? '');
    const errors: Record<string, string[]> = {};

    if (!name) {
      errors.name = ['Please enter your fullname.'];
    }

    if (!/^\S+@\S+\.\S+$/.test(email)) {
      errors.email = ['The email address field must be a valid email address.'];
    } else if (this.users.some((user) => user.email === email)) {
      errors.email = ['The email address has already been taken.'];
    }

    if (password.length < 8) {
      errors.password = ['The password field must be at least 8 characters.'];
    } else if (password !== body.password_confirmation) {
      errors.password = ['The password field confirmation does not match.'];
    }

    if (Object.keys(errors).length) {
      return this.error(422, 'The given data was invalid.', errors);
    }

    const joined = invite?.workspace ? this.workspaces.find((workspace) => workspace.id === invite.workspace?.id) : undefined;
    const account: User & { password: string } = {
      id: Math.max(...this.users.map((user) => user.id)) + 1,
      name,
      email,
      initials: name.split(/\s+/).map((part) => part[0]!.toUpperCase()).slice(0, 2).join(''),
      access_level: joined ? (invite?.access_level ?? null) : null,
      tenant: joined
        ? {
            id: joined.id,
            name: joined.name,
            slug: joined.slug,
            status: joined.status,
            commodity: joined.commodity,
            active_profile: joined.active_profile,
          }
        : null,
      platform_admin: false,
      password,
    };

    this.users.push(account);

    if (invite) {
      invite.uses += 1;
      invite.status = invite.uses >= invite.max_uses ? 'used' : invite.status;
    }

    const { password: _password, ...user } = account;
    const envelope = { status: 'success', status_code: 201, message: 'Registration was successful', data: user };

    return this.json(201, { ...envelope, token: MockApi.tokenFor(user) } as Envelope<User>);
  }

  private static readonly INVALID_INVITE = 'This invite is not valid. It may have expired, been used up or withdrawn.';

  private static readonly INVITE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

  private usableInvite(code: string): SignupInvite | null {
    const normalized = code.replace(/[^A-Za-z0-9]/g, '').toUpperCase();

    return this.invites.find((invite) => invite.code === normalized && invite.status === 'active') ?? null;
  }

  private lookupInvite(code: string): Response {
    const invite = this.usableInvite(code);

    if (!invite) {
      return this.error(422, MockApi.INVALID_INVITE, { invite: [MockApi.INVALID_INVITE] });
    }

    return this.ok({
      code: invite.code,
      kind: invite.kind,
      email: invite.email,
      expires_at: invite.expires_at,
      workspace: invite.workspace?.name ?? null,
    });
  }

  private findInvites(query: URLSearchParams): SignupInvite[] {
    const search = query.get('search')?.toLowerCase() ?? '';

    return this.invites
      .filter(
        (invite) =>
          (!query.get('kind') || invite.kind === query.get('kind')) &&
          (!query.get('status') || invite.status === query.get('status')) &&
          (!query.get('batch') || invite.batch === query.get('batch')) &&
          (!search ||
            (invite.email ?? '').toLowerCase().includes(search) ||
            invite.code.includes(search.replace(/[^a-z0-9]/g, '').toUpperCase())),
      )
      .sort((a, b) => b.created_at.localeCompare(a.created_at) || b.id - a.id);
  }

  private inviteOptions(body: Record<string, unknown>, user: User | null): Pick<
    SignupInvite,
    'expires_at' | 'workspace' | 'access_level' | 'invited_by' | 'created_at'
  > {
    const workspace = this.workspaces.find((candidate) => candidate.id === body.workspace_id);

    return {
      expires_at: typeof body.expires_at === 'string' && body.expires_at ? body.expires_at : null,
      workspace: workspace ? { id: workspace.id, name: workspace.name } : null,
      access_level: workspace ? ((body.access_level as AccessLevel | undefined) ?? null) : null,
      invited_by: user?.name ?? null,
      created_at: new Date().toISOString(),
    };
  }

  private inviteCode(length: number): string {
    return Array.from({ length }, () => MockApi.INVITE_ALPHABET[Math.floor(Math.random() * MockApi.INVITE_ALPHABET.length)]).join('');
  }

  private nextInviteId(): number {
    return Math.max(0, ...this.invites.map((invite) => invite.id)) + 1;
  }

  private inviteEmails(body: Record<string, unknown>, user: User | null): Response {
    const emails = [...new Set((Array.isArray(body.emails) ? body.emails : []).map((email) => String(email).trim().toLowerCase()))];
    const invalid = emails.findIndex((email) => !/^\S+@\S+\.\S+$/.test(email));

    if (!emails.length || emails.length > 500) {
      return this.error(422, 'The given data was invalid.', { emails: ['Add between 1 and 500 email addresses.'] });
    }

    if (invalid >= 0) {
      return this.error(422, 'The given data was invalid.', { [`emails.${invalid}`]: [`${emails[invalid]} is not a valid email address.`] });
    }

    const registered = emails.filter((email) => this.users.some((known) => known.email === email));
    const options = this.inviteOptions(body, user);
    const expiresAt = options.expires_at ?? new Date(Date.now() + 14 * 86_400_000).toISOString();
    const invites = emails
      .filter((email) => !registered.includes(email))
      .map((email) => {
        const open = this.invites.find((invite) => invite.kind === 'email' && invite.email === email && invite.status === 'active');
        const invite: SignupInvite = open ?? {
          id: this.nextInviteId(),
          kind: 'email',
          email,
          code: this.inviteCode(24),
          batch: null,
          status: 'active',
          max_uses: 1,
          uses: 0,
          revoked_at: null,
          sent_at: null,
          ...options,
        };

        Object.assign(invite, { ...options, created_at: invite.created_at, expires_at: expiresAt, sent_at: new Date().toISOString() });

        if (!open) {
          this.invites.push(invite);
        }

        return invite;
      });

    return this.json(201, {
      status: 'success',
      status_code: 201,
      message: `${invites.length} ${invites.length === 1 ? 'invite' : 'invites'} sent.`,
      data: invites,
      registered,
    } as Envelope<SignupInvite[]>);
  }

  private generateCodes(body: Record<string, unknown>, user: User | null): Response {
    const count = Number(body.count);
    const maxUses = Number(body.max_uses);
    const errors: Record<string, string[]> = {};

    if (!Number.isInteger(count) || count < 1 || count > 500) {
      errors.count = ['Generate between 1 and 500 codes.'];
    }

    if (!Number.isInteger(maxUses) || maxUses < 1) {
      errors.max_uses = ['Each code must admit at least one person.'];
    }

    if (Object.keys(errors).length) {
      return this.error(422, 'The given data was invalid.', errors);
    }

    const batch = crypto.randomUUID();
    const options = this.inviteOptions(body, user);
    const codes = Array.from({ length: count }, (): SignupInvite => ({
      id: this.nextInviteId(),
      kind: 'code',
      email: null,
      code: this.inviteCode(10),
      batch,
      status: 'active',
      max_uses: maxUses,
      uses: 0,
      sent_at: null,
      revoked_at: null,
      ...options,
    })).map((invite, index) => ({ ...invite, id: invite.id + index }));

    this.invites.push(...codes);

    return this.json(201, {
      status: 'success',
      status_code: 201,
      message: `${count} ${count === 1 ? 'code' : 'codes'} generated.`,
      data: codes,
      batch,
    } as Envelope<SignupInvite[]>);
  }

  private resendInvite(id: number): Response {
    const invite = this.invites.find((candidate) => candidate.id === id);

    if (!invite) {
      return this.error(404, 'Invite not found.');
    }

    if (invite.kind !== 'email' || invite.status !== 'active') {
      return this.error(422, 'Only unused email invites can be sent again.', { invite: ['Only unused email invites can be sent again.'] });
    }

    invite.sent_at = new Date().toISOString();

    return this.ok(invite, 'Invite sent again.', 202);
  }

  private revokeInvites(body: Record<string, unknown>): Response {
    const ids = (Array.isArray(body.ids) ? body.ids : []).map(Number);
    const invites = this.invites.filter((invite) => ids.includes(invite.id));

    for (const invite of invites.filter((candidate) => !candidate.revoked_at)) {
      invite.revoked_at = new Date().toISOString();
      invite.status = 'revoked';
    }

    return this.ok(invites, `${invites.length} ${invites.length === 1 ? 'invite' : 'invites'} withdrawn.`, 202);
  }

  private registerActor(body: Record<string, unknown>): Response {
    const errors: Record<string, string[]> = {};
    const legalName = typeof body.legal_name === 'string' ? body.legal_name.trim() : '';
    const type = body.type as ApiActor['type'];

    if (!legalName) {
      errors.legal_name = ['The legal name field is required.'];
    }

    if (!type) {
      errors.type = ['The type field is required.'];
    }

    if (Object.keys(errors).length) {
      return this.error(422, 'The given data was invalid.', errors);
    }

    const number = String(this.actors.length + 200).padStart(4, '0');
    const site = this.sites.find((candidate) => candidate.id === body.site_id) ?? null;
    const now = new Date().toISOString();
    const actor: ApiActor = {
      id: `act_${number}`,
      code: `ACT-${number}`,
      type,
      roles: (body.roles as ApiActor['roles'] | undefined) ?? [type],
      pseudonym: `FA-${number.slice(-3)}`,
      verification_status: 'unverified',
      verified_at: null,
      discloses_name_publicly: false,
      site_id: site?.id ?? null,
      site: site ? { id: site.id, code: site.code, name: site.name } : null,
      user_id: null,
      identity: {
        legal_name: legalName,
        phone: (body.phone as string | null) ?? null,
        documents: (body.documents as unknown[] | null) ?? [],
      },
      created_at: now,
      updated_at: now,
    };

    this.actors.unshift(actor);

    return this.ok(actor, 'Actor registered.', 201);
  }

  private updateActor(id: string, body: Record<string, unknown>): Response {
    const actor = this.actors.find((candidate) => candidate.id === id);

    if (!actor) {
      return this.error(404, 'Actor not found.');
    }

    if (Array.isArray(body.roles)) {
      if (!body.roles.length) {
        return this.error(422, 'The given data was invalid.', { roles: ['Choose at least one role.'] });
      }

      actor.roles = body.roles as ApiActor['roles'];
    }

    if (typeof body.verification_status === 'string') {
      const verifying = body.verification_status === 'verified' && actor.verification_status !== 'verified';

      actor.verification_status = body.verification_status as ApiActor['verification_status'];
      actor.verified_at = verifying ? new Date().toISOString() : actor.verification_status === 'verified' ? actor.verified_at : null;
    }

    if ('site_id' in body) {
      const site = this.sites.find((candidate) => candidate.id === body.site_id) ?? null;

      actor.site_id = site?.id ?? null;
      actor.site = site ? { id: site.id, code: site.code, name: site.name } : null;
    }

    if (typeof body.discloses_name_publicly === 'boolean') {
      actor.discloses_name_publicly = body.discloses_name_publicly;
    }

    actor.updated_at = new Date().toISOString();

    return this.ok(actor, 'Actor updated.', 202);
  }

  private registerOrigin(body: Record<string, unknown>): Response {
    const name = typeof body.name === 'string' ? body.name.trim() : '';
    const geometry = body.geometry as ApiOrigin['geometry'] | undefined;
    const kind = body.kind as ApiOrigin['kind'];
    const errors: Record<string, string[]> = {};

    if (!this.actors.some((actor) => actor.id === body.actor_id)) {
      errors.actor_id = ['The selected actor is invalid.'];
    }

    if (!name) {
      errors.name = ['The name field is required.'];
    }

    if (!geometry?.coordinates?.length) {
      errors.geometry = ['The geometry field is required.'];
    } else if (geometry.type !== (kind === 'polygon' ? 'Polygon' : 'Point')) {
      errors.geometry = [
        `A ${kind} origin needs a ${kind === 'polygon' ? 'Polygon' : 'Point'} geometry.`,
      ];
    }

    if (Object.keys(errors).length) {
      return this.error(422, 'The given data was invalid.', errors);
    }

    const number = String(this.origins.length + 100).padStart(4, '0');
    const origin: ApiOrigin = {
      id: `org_${number}`,
      code: `ORG-${number}`,
      name,
      kind,
      actor_id: String(body.actor_id),
      site_id: (body.site_id as string | null) ?? null,
      geometry: geometry!,
      accuracy_m: (body.accuracy_m as number | null) ?? null,
      capture_method: body.capture_method as ApiOrigin['capture_method'],
      area_ha: null,
      created_at: new Date().toISOString(),
    };

    this.origins.unshift(origin);

    return this.ok(origin, 'Origin registered.', 201);
  }

  private createSite(body: Record<string, unknown>): Response {
    const name = typeof body.name === 'string' ? body.name.trim() : '';

    if (!name || !body.kind) {
      return this.error(422, 'The given data was invalid.', {
        ...(name ? {} : { name: ['The name field is required.'] }),
        ...(body.kind ? {} : { kind: ['The kind field is required.'] }),
      });
    }

    const site: Site = {
      id: `site_${this.sites.length + 1}`,
      code: `SITE-${String(this.sites.length + 1).padStart(4, '0')}`,
      name,
      kind: body.kind as Site['kind'],
    };

    this.sites.push(site);

    return this.ok(site, 'Site created.', 201);
  }

  /** Stores an upload in memory, like the API: one copy per client id, images and PDFs up to 10 MB. */
  private async storeAttachment(form: FormData | null, user: User | null): Promise<Response> {
    const file = form?.get('file');

    if (!(file instanceof Blob)) {
      return this.error(422, 'The given data was invalid.', { file: ['The file field is required.'] });
    }

    if (!ATTACHMENT_TYPES.includes(file.type)) {
      return this.error(422, 'The given data was invalid.', {
        file: ['The file field must be a file of type: jpg, jpeg, png, webp, heic, pdf.'],
      });
    }

    if (file.size > ATTACHMENT_MAX_BYTES) {
      return this.error(422, 'The given data was invalid.', {
        file: ['The file field must not be greater than 10240 kilobytes.'],
      });
    }

    const id = String(form?.get('id') || crypto.randomUUID());
    const existing = this.attachments.find((attachment) => attachment.meta.id === id);

    if (existing) {
      return this.ok(existing.meta, 'Attachment stored.');
    }

    const bytes = await file.arrayBuffer();
    const digest = await crypto.subtle.digest('SHA-256', bytes);
    const meta: Attachment = {
      id,
      event_id: (form?.get('event_id') as string | null) || null,
      name: file instanceof File ? file.name : null,
      mime: file.type,
      size: file.size,
      sha256: [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, '0')).join(''),
      uploaded_by: user?.id ?? null,
      created_at: new Date().toISOString(),
      download_url: `/attachments/${id}/download`,
    };

    this.attachments.push({ meta, bytes });

    return this.ok(meta, 'Attachment stored.', 201);
  }

  private attachmentFile(id: string): Response {
    const attachment = this.attachments.find((candidate) => candidate.meta.id === id);

    if (!attachment) {
      return this.error(404, 'Not found.');
    }

    return new Response(attachment.bytes, {
      headers: {
        'Content-Type': attachment.meta.mime,
        'Content-Disposition': `inline; filename="${attachment.meta.name ?? attachment.meta.id}"`,
        'Content-Length': String(attachment.meta.size),
      },
    });
  }

  /** Checks the value against its dictionary key, like the API's FactRecorder. */
  private recordFact(body: Record<string, unknown>, user: User | null): Response {
    if (user?.access_level === 'buyer_auditor') {
      return this.error(403, 'This action is unauthorized.');
    }

    const key = fx.dictionary.find((entry) => entry.key === body.key);

    if (!key || !key.subjects.includes(String(body.subject_type))) {
      return this.error(422, 'The given data was invalid.', { key: ['This key does not apply to this record.'] });
    }

    const value = body.value;
    const valid =
      (key.value_type === 'string' && typeof value === 'string' && value !== '') ||
      (key.value_type === 'number' && typeof value === 'number') ||
      (key.value_type === 'integer' && Number.isInteger(value)) ||
      (key.value_type === 'boolean' && typeof value === 'boolean') ||
      (key.value_type === 'date' && typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)) ||
      (key.value_type === 'enum' && key.options.includes(String(value)));

    if (!valid) {
      return this.error(422, 'The given data was invalid.', { value: [`This is not a valid ${key.label.toLowerCase()}.`] });
    }

    const fact: Fact = {
      id: `fact_${this.facts.length + 1}`,
      subject_type: String(body.subject_type),
      subject_id: String(body.subject_id),
      key: key.key,
      value: value as Fact['value'],
      unit: (body.unit as string | null) ?? key.unit,
      evidence_id: (body.evidence_id as string | null) ?? null,
      recorded_by: user?.id ?? null,
      event_id: null,
      recorded_at: new Date().toISOString(),
    };

    this.facts.unshift(fact);

    return this.ok(fact, 'Fact recorded.', 201);
  }

  /** Stores a correction the way the API does: the replaced event keeps its row and points at the new one. */
  private recordEvent(body: Record<string, unknown>, user: User | null): Response {
    if (user?.access_level === 'buyer_auditor') {
      return this.error(403, 'This action is unauthorized.');
    }

    const existing = this.events.find((event) => event.id === body.id);

    if (existing) {
      return this.ok(existing, 'Event already recorded.');
    }

    if (body.type !== 'entry.corrected') {
      return this.error(422, 'The mock only records corrections.', { type: ['The mock only records corrections.'] });
    }

    const payload = (body.payload ?? {}) as { reason?: unknown; corrected_type?: unknown; corrected_payload?: unknown };
    const target = this.events.find((event) => event.id === body.supersedes);

    if (!target) {
      return this.error(422, 'The given data was invalid.', { supersedes: ['The event being replaced does not exist.'] });
    }

    if (target.superseded_by) {
      return this.error(422, 'The given data was invalid.', {
        supersedes: ['That event was already corrected. Correct the latest version instead.'],
      });
    }

    if (typeof payload.reason !== 'string' || payload.reason.trim().length < 3) {
      return this.error(422, 'The given data was invalid.', { 'payload.reason': ['Give a reason of at least 3 characters.'] });
    }

    const event: CapturedEvent = {
      id: String(body.id),
      type: 'entry.corrected',
      stage: String(body.stage),
      schema_version: 1,
      summary: `Corrected ${target.summary.charAt(0).toLowerCase()}${target.summary.slice(1)}`,
      status: 'accepted',
      flags: [],
      actor_id: user?.id ?? null,
      device_id: null,
      site_id: (body.site_id as string | null) ?? null,
      occurred_at: String(body.occurred_at),
      recorded_at: new Date().toISOString(),
      supersedes: target.id,
      superseded_by: null,
      payload: payload as Record<string, unknown>,
    };

    target.superseded_by = event.id;
    this.events.unshift(event);

    return this.ok(event, 'Event recorded.', 201);
  }

  private addMember(body: Record<string, unknown>, user: User | null): Response {
    if (user?.access_level !== 'client_admin') {
      return this.error(403, 'This action is unauthorized.');
    }

    const email = typeof body.email === 'string' && body.email ? body.email.toLowerCase() : null;
    const phone = typeof body.phone === 'string' && body.phone ? body.phone : null;
    const firstname = typeof body.firstname === 'string' ? body.firstname.trim() : '';
    const lastname = typeof body.lastname === 'string' ? body.lastname.trim() : '';
    const level = body.access_level as AccessLevel;
    const errors: Record<string, string[]> = {};

    if (!email && !phone) {
      errors.email = ['The email field is required when phone is not present.'];
    }

    if (!firstname) {
      errors.firstname = ['The firstname field is required.'];
    }

    if (!fx.accessLevels.includes(level)) {
      errors.access_level = ['The selected access level is invalid.'];
    }

    if (this.members.some((member) => (email && member.email === email) || (phone && member.phone === phone))) {
      errors.email = ['This person is already a member of this workspace.'];
    }

    if (Object.keys(errors).length) {
      return this.error(422, 'The given data was invalid.', errors);
    }

    const name = [firstname, lastname].filter(Boolean).join(' ');
    const member: Member = {
      id: String(100 + this.members.length),
      name,
      initials: name
        .split(/\s+/)
        .map((part) => part[0]?.toUpperCase())
        .join('')
        .slice(0, 2),
      email: email ?? '',
      phone,
      access_level: level,
      role_label: fx.roleLabels[level],
      devices_label: 'No devices yet',
      status: 'invited',
      last_seen_at: null,
    };

    this.members.push(member);

    return this.ok(member, 'Member added.', 201);
  }

  private changeAccess(id: string, body: Record<string, unknown>, user: User | null): Response {
    const member = this.otherMember(id, user);

    if (member instanceof Response) {
      return member;
    }

    const level = body.access_level as AccessLevel;

    if (!fx.accessLevels.includes(level)) {
      return this.error(422, 'The given data was invalid.', { access_level: ['The selected access level is invalid.'] });
    }

    member.access_level = level;
    member.role_label = fx.roleLabels[level];

    return this.ok(member, 'Access updated.', 202);
  }

  private removeMember(id: string, user: User | null): Response {
    const member = this.otherMember(id, user);

    if (member instanceof Response) {
      return member;
    }

    this.members.splice(this.members.indexOf(member), 1);

    return this.ok([], 'Member removed.', 202);
  }

  /** The member a client admin may change: anyone in the workspace but themselves. */
  private otherMember(id: string, user: User | null): Member | Response {
    if (user?.access_level !== 'client_admin') {
      return this.error(403, 'This action is unauthorized.');
    }

    const member = this.members.find((candidate) => candidate.id === id);

    if (!member) {
      return this.error(404, 'This person is not a member of this workspace.');
    }

    if (member.id === String(user.id)) {
      return this.error(422, 'You cannot change your own access.', { user: ['You cannot change your own access.'] });
    }

    return member;
  }

  private findWorkspaces(query: URLSearchParams): Workspace[] {
    const search = query.get('search')?.toLowerCase() ?? '';
    const status = query.get('status');

    return this.workspaces.filter(
      (workspace) =>
        (!search || `${workspace.name} ${workspace.slug}`.toLowerCase().includes(search)) &&
        (!status || workspace.status === status),
    );
  }

  private withWorkspace(id: string, handle: (workspace: Workspace) => Response): Response {
    const workspace = this.workspaces.find((candidate) => candidate.id === id);

    return workspace ? handle(workspace) : this.error(404, 'Workspace not found.');
  }

  private createWorkspace(body: Record<string, unknown>): Response {
    const name = String(body.name ?? '').trim();
    const slug = String(body.slug ?? '').trim();
    const profiles = Array.isArray(body.profiles) ? body.profiles.map(String) : [];
    const admin = (body.admin ?? {}) as Record<string, unknown>;
    const errors: Record<string, string[]> = {};

    if (!name) {
      errors.name = ['The name field is required.'];
    }

    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) {
      errors.slug = ['The slug field format is invalid.'];
    } else if (this.workspaces.some((workspace) => workspace.slug === slug)) {
      errors.slug = ['The slug has already been taken.'];
    }

    if (!fx.commodityTemplates.some((template) => template.key === body.commodity)) {
      errors.commodity = ['The selected commodity is invalid.'];
    }

    if (!profiles.length) {
      errors.profiles = ['The profiles field is required.'];
    } else if (profiles.some((profile) => !fx.profiles.some((known) => known.slug === profile))) {
      errors.profiles = ['Unknown profile.'];
    }

    if (!String(admin.firstname ?? '').trim()) {
      errors['admin.firstname'] = ['The admin.firstname field is required.'];
    }

    if (!admin.email && !admin.phone) {
      errors['admin.email'] = ['The admin.email field is required when admin.phone is not present.'];
    }

    if (Object.keys(errors).length) {
      return this.error(422, 'The given data was invalid.', errors);
    }

    const workspace: Workspace = {
      id: crypto.randomUUID(),
      name,
      slug,
      status: 'active',
      commodity: String(body.commodity),
      active_profile: profiles[0]!,
      enabled_profiles: profiles,
      public_lookup: body.public_lookup === true,
      created_at: new Date().toISOString(),
    };

    this.workspaces.unshift(workspace);

    return this.ok(workspace, 'Workspace created.', 201);
  }

  private updateWorkspace(workspace: Workspace, body: Record<string, unknown>): Response {
    if (body.active_profile !== undefined && !workspace.enabled_profiles.includes(String(body.active_profile))) {
      return this.error(422, 'The given data was invalid.', {
        active_profile: ['The active profile must be one of the enabled profiles.'],
      });
    }

    if (typeof body.name === 'string' && !body.name.trim()) {
      return this.error(422, 'The given data was invalid.', { name: ['The name field is required.'] });
    }

    if (typeof body.name === 'string') {
      workspace.name = body.name.trim();
    }

    if (body.active_profile !== undefined) {
      workspace.active_profile = String(body.active_profile);
    }

    if (typeof body.public_lookup === 'boolean') {
      workspace.public_lookup = body.public_lookup;
    }

    if (body.status === 'active' || body.status === 'suspended') {
      workspace.status = body.status as WorkspaceStatus;
    }

    return this.ok(workspace, 'Workspace updated.', 202);
  }

  private enableProfile(workspace: Workspace, body: Record<string, unknown>): Response {
    const profile = String(body.profile ?? '');

    if (!fx.profiles.some((known) => known.slug === profile)) {
      return this.error(422, 'The given data was invalid.', { profile: [`Unknown profile ${profile}.`] });
    }

    if (!workspace.enabled_profiles.includes(profile)) {
      workspace.enabled_profiles.push(profile);
    }

    if (body.active === true) {
      workspace.active_profile = profile;
    }

    return this.ok(workspace, 'Profile enabled.', 202);
  }

  private usageFor(month: string): UsageMonth[] {
    return (fx.usageByMonth[month] ?? []).map(({ workspace, devices, closed }) => ({
      workspace: this.workspaces.find((candidate) => candidate.id === workspace),
      month: `${month}-01`,
      active_devices: devices,
      closed,
      rate: '1500.00',
      currency: 'NGN',
      amount: (devices * 1500).toFixed(2),
      closed_at: closed ? `${month}-28T23:59:00+01:00` : null,
    }));
  }

  /** The signed-in member's workspace; the mock serves the first fixture workspace. */
  private ownWorkspace(): Workspace {
    return this.workspaces[0]!;
  }

  private updateOwnWorkspace(body: Record<string, unknown>, user: User | null): Response {
    if (user?.access_level !== 'client_admin') {
      return this.error(403, 'This action is unauthorized.');
    }

    const { status: _status, ...changes } = body;

    return this.updateWorkspace(this.ownWorkspace(), changes);
  }

  private saveCommodity(body: Record<string, unknown>, existing?: Commodity): Response {
    const key = existing?.key ?? String(body.key ?? '');
    const name = String(body.name ?? '').trim();
    const unit = String(body.unit ?? '').trim();
    const stages = Array.isArray(body.stages) ? body.stages.map(String) : [];
    const errors: Record<string, string[]> = {};

    if (!existing && !/^[a-z][a-z0-9_-]{0,31}$/.test(key)) {
      errors.key = ['The key field format is invalid.'];
    } else if (!existing && this.commodities.some((commodity) => commodity.key === key)) {
      errors.key = ['The key has already been taken.'];
    }

    if (!name) {
      errors.name = ['The name field is required.'];
    }

    if (!unit) {
      errors.unit = ['The unit field is required.'];
    }

    if (!stages.length) {
      errors.stages = ['The stages field is required.'];
    }

    if (Object.keys(errors).length) {
      return this.error(422, 'The given data was invalid.', errors);
    }

    const commodity: Commodity = {
      key,
      name,
      unit: existing?.unit ?? unit,
      pieces_per_unit: (body.pieces_per_unit as number | null) ?? null,
      piece_name: (body.piece_name as string | null) ?? null,
      grades: Array.isArray(body.grades) ? body.grades.map(String) : [],
      stages,
    };

    if (existing) {
      Object.assign(existing, commodity);

      return this.ok(existing, 'Commodity updated.', 202);
    }

    this.commodities.push(commodity);

    return this.ok(commodity, 'Commodity added.', 201);
  }

  private addDictionaryKey(body: Record<string, unknown>): Response {
    const key = String(body.key ?? '');
    const label = String(body.label ?? '').trim();
    const subjects = Array.isArray(body.subjects) ? body.subjects.map(String) : [];
    const errors: Record<string, string[]> = {};

    if (!/^[a-z][a-z0-9_.]{1,63}$/.test(key)) {
      errors.key = ['The key field format is invalid.'];
    } else if (this.dictionary.some((entry) => entry.key === key)) {
      errors.key = ['The key has already been taken.'];
    }

    if (!label) {
      errors.label = ['The label field is required.'];
    }

    if (!subjects.length) {
      errors.subjects = ['The subjects field is required.'];
    }

    if (Object.keys(errors).length) {
      return this.error(422, 'The given data was invalid.', errors);
    }

    const entry: DictionaryKey = {
      key,
      label,
      group: String(body.group ?? 'general') || 'general',
      value_type: body.value_type as DictionaryKey['value_type'],
      unit: (body.unit as string | null) ?? null,
      options: Array.isArray(body.options) ? body.options.map(String) : [],
      subjects,
      owner: 'core',
      help: (body.help as string | null) ?? null,
    };

    this.dictionary.push(entry);

    return this.ok(entry, 'Dictionary key added.', 201);
  }

  private updateDictionaryKey(key: string, body: Record<string, unknown>): Response {
    const entry = this.dictionary.find((candidate) => candidate.key === key);

    if (!entry) {
      return this.error(404, 'Not found.');
    }

    if (entry.owner !== 'core') {
      return this.error(422, 'The given data was invalid.', {
        key: [`${key} belongs to the ${entry.owner} profile and changes with it.`],
      });
    }

    const options = Array.isArray(body.options) ? body.options.map(String) : entry.options;

    if (entry.options.some((option) => !options.includes(option))) {
      return this.error(422, 'The given data was invalid.', { options: ['Options can be added, never removed.'] });
    }

    if (typeof body.label === 'string' && !body.label.trim()) {
      return this.error(422, 'The given data was invalid.', { label: ['The label field is required.'] });
    }

    Object.assign(entry, {
      label: typeof body.label === 'string' ? body.label.trim() : entry.label,
      group: typeof body.group === 'string' && body.group ? body.group : entry.group,
      unit: body.unit === undefined ? entry.unit : ((body.unit as string | null) ?? null),
      help: body.help === undefined ? entry.help : ((body.help as string | null) ?? null),
      options,
    });

    return this.ok(entry, 'Dictionary key updated.', 202);
  }

  /** Applies known keys after checking each value against its entry's type, like the API's validator. */
  private saveConfigurations(body: Record<string, unknown>): Response {
    const errors: Record<string, string[]> = {};
    const entries = this.configurations.filter((entry) => entry.key in body);

    for (const entry of entries) {
      const value = body[entry.key];
      const valid =
        value === null ||
        (entry.type === 'boolean' && typeof value === 'boolean') ||
        (entry.type === 'number' &&
          typeof value === 'number' &&
          Number.isFinite(value) &&
          (entry.max === null || (value >= 0 && value <= entry.max))) ||
        (entry.type === 'email' && typeof value === 'string' && /^\S+@\S+\.\S+$/.test(value)) ||
        (['string', 'text', 'url'].includes(entry.type) && typeof value === 'string');

      if (!valid) {
        errors[entry.key] = [`The ${entry.title.toLowerCase()} field is invalid.`];
      }
    }

    if (Object.keys(errors).length) {
      return this.error(422, 'The given data was invalid.', errors);
    }

    for (const entry of entries) {
      entry.value = body[entry.key];
    }

    return this.ok(this.configurations, 'Configuration Saved!', 202);
  }

  /** Stands in for the queue worker: anything queued has been sent by the next read. */
  private sendQueued(): Submission[] {
    for (const submission of this.submissions.filter((candidate) => candidate.status === 'queued')) {
      Object.assign(submission, {
        status: 'submitted',
        external_id: `dds-${submission.id.slice(4)}`,
        attempts: submission.attempts + 1,
        submitted_at: new Date().toISOString(),
      });
    }

    return this.submissions;
  }

  private withTemplate(key: string, then: (key: string) => Response): Response {
    return this.templates.has(key) ? then(key) : this.error(404, 'Unknown template.');
  }

  private withSubmission(id: string, then: (submission: Submission) => Response): Response {
    const submission = this.sendQueued().find((candidate) => candidate.id === id);

    return submission ? then(submission) : this.error(404, 'Filing not found.');
  }

  private fileDocument(id: string, body: Record<string, unknown>): Response {
    const document = fx.documents.find((candidate) => candidate.id === id);

    if (!document) {
      return this.error(404, 'Document not found.');
    }

    if (document.profile_version.slug !== 'eu-deforestation') {
      return this.error(422, 'The given data was invalid.', {
        document: [`${document.profile_version.name} documents cannot be filed directly.`],
      });
    }

    const pathway = this.pathways.find((candidate) => candidate.pathway === 'eu-traces')!;
    const errors: Record<string, string[]> = {};
    const optionalText = (key: string, max: number) => {
      const value = body[key];

      if (value !== undefined && value !== null && (typeof value !== 'string' || value.length > max)) {
        errors[key] = [`Use at most ${max} characters.`];
      }
    };

    if (!pathway.configured) {
      errors.pathway = ["Add this workspace's EU TRACES credentials first."];
    }

    if (!['IMPORT', 'EXPORT', 'DOMESTIC'].includes(String(body.activity_type))) {
      errors.activity_type = ['The selected activity type is invalid.'];
    }

    for (const key of ['country_of_activity', 'border_cross_country']) {
      if (body[key] != null && !/^[A-Z]{2}$/.test(String(body[key]))) {
        errors[key] = ['Use a two-letter country code.'];
      }
    }

    optionalText('description_of_goods', 150);
    optionalText('comment', 2000);

    if (this.submissions.some((candidate) => candidate.document_id === id && ['queued', 'submitted', 'available'].includes(candidate.status))) {
      errors.document = [`${document.number} is already filed.`];
    }

    if (Object.keys(errors).length) {
      return this.error(422, 'The given data was invalid.', errors);
    }

    const submission: Submission = {
      id: `sub_${crypto.randomUUID().slice(0, 8)}`,
      document_id: document.id,
      document_number: document.number,
      pathway: pathway.pathway,
      environment: pathway.environment ?? 'acceptance',
      status: 'queued',
      external_id: null,
      reference_number: null,
      verification_number: null,
      detail: null,
      attempts: 0,
      inputs: body,
      submitted_at: null,
      checked_at: null,
      created_at: new Date().toISOString(),
    };

    this.submissions.unshift(submission);

    return this.ok(submission, 'Filing queued.', 202);
  }

  private saveCredentials(key: string, body: Record<string, unknown>): Response {
    const pathway = this.pathways.find((candidate) => candidate.pathway === key);

    if (!pathway) {
      return this.error(404, 'Unknown filing pathway.');
    }

    const errors: Record<string, string[]> = {};

    if (!pathway.environments.includes(String(body.environment))) {
      errors.environment = ['The selected environment is invalid.'];
    }

    for (const field of ['username', 'authentication_key']) {
      if (!body[field]) {
        errors[field] = [`The ${field.replace('_', ' ')} field is required.`];
      }
    }

    if (Object.keys(errors).length) {
      return this.error(422, 'The given data was invalid.', errors);
    }

    Object.assign(pathway, { configured: true, environment: String(body.environment), updated_at: new Date().toISOString() });

    return this.ok(pathway, 'Credentials saved.', 202);
  }

  private isStaff(user: User | null): boolean {
    return user?.access_level === 'client_admin' || user?.access_level === 'operator';
  }

  /** The certificate as a JSON file, the way the API serves `format=json`. */
  private file(document: TraceDocument): Response {
    return new Response(JSON.stringify(document, null, 2), {
      headers: {
        'Content-Type': 'application/json',
        'Content-Disposition': `attachment; filename="${document.number}.json"`,
        'X-Content-Hash': document.content_hash,
      },
    });
  }

  /** The lineage as a sortable records sheet, standing in for the API's CSV package. */
  private csv(document: TraceDocument): Response {
    const rows = ['traceability_lot_code,step', ...document.lineage.map((code, index) => `${code},${index + 1}`)];

    return new Response(rows.join('\n') + '\n', {
      headers: {
        'Content-Type': 'text/csv',
        'Content-Disposition': `attachment; filename="${document.number}.csv"`,
        'X-Content-Hash': document.content_hash,
      },
    });
  }

  /** A one-page placeholder PDF naming the certificate, standing in for the API's render. */
  private pdf(document: TraceDocument): Response {
    return new Response(new MockPdf(`${document.number} · ${document.batch_code} · mock certificate`).render(), {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="${document.number}.pdf"`,
        'X-Content-Hash': document.content_hash,
      },
    });
  }

  private isBuyer(user: User | null): boolean {
    return user?.access_level === 'buyer_auditor';
  }

  private page<T>(rows: T[], query: URLSearchParams): Response {
    return this.json(200, this.pageOf(rows, query));
  }

  private pageOf<T>(rows: T[], query: URLSearchParams): Envelope<T[]> {
    const perPage = Math.min(Math.max(Number(query.get('per_page')) || 15, 1), MAX_PER_PAGE);
    const lastPage = Math.max(Math.ceil(rows.length / perPage), 1);
    const currentPage = Math.min(Math.max(Number(query.get('page')) || 1, 1), lastPage);
    const start = (currentPage - 1) * perPage;
    const slice = rows.slice(start, start + perPage);

    return {
      status: 'success',
      status_code: 200,
      message: 'OK',
      data: slice,
      meta: {
        current_page: currentPage,
        last_page: lastPage,
        per_page: perPage,
        total: rows.length,
        from: slice.length ? start + 1 : null,
        to: slice.length ? start + slice.length : null,
      },
    };
  }

  private ok<T>(data: T, message = 'OK', status = 200): Response {
    return this.json(status, { status: 'success', status_code: status, message, data });
  }

  private error(status: number, message: string, errors?: Record<string, string[]>): Response {
    return this.json(status, { status: 'error', status_code: status, message, data: null, errors });
  }

  private json<T>(status: number, payload: Envelope<T>): Response {
    return new Response(JSON.stringify(payload), {
      status,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}
