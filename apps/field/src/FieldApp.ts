import { AuthService } from '@/auth/AuthService';
import { AttachmentRepository } from '@/data/AttachmentRepository';
import { useSessionStore } from '@/auth/sessionStore';
import { BatchRepository } from '@/data/BatchRepository';
import { CodeAllocator } from '@/data/CodeAllocator';
import { Database } from '@/data/Database';
import { EventRepository } from '@/data/EventRepository';
import { KeyValueStore } from '@/data/KeyValueStore';
import { OriginRepository } from '@/data/OriginRepository';
import { PhotoStore } from '@/data/PhotoStore';
import { TaskRepository } from '@/data/TaskRepository';
import { EventRecorder } from '@/domain/EventRecorder';
import { Lineage } from '@/domain/Lineage';
import { Projector } from '@/domain/Projector';
import type { Language } from '@/i18n/Translator';
import { useLanguageStore } from '@/i18n/language';
import { config } from '@/lib/config';
import { EventWireFormat } from '@/sync/EventWireFormat';
import { HttpFieldApi } from '@/sync/HttpFieldApi';
import { AttachmentUploader } from '@/sync/AttachmentUploader';
import { MockFieldApi } from '@/sync/MockFieldApi';
import { SyncEngine } from '@/sync/SyncEngine';
import type { Commodity } from '@/sync/types';

const defaultCommodity: Commodity = {
  key: 'eggs',
  name: 'Eggs',
  unit: 'crate',
  pieces_per_unit: 30,
  piece_name: 'egg',
  grades: ['A', 'Reject'],
};

/** Composition root: one instance wires storage, capture, sync and auth together. */
export class FieldApp {
  private commodity: Commodity = defaultCommodity;

  private constructor(
    readonly db: Database,
    readonly events: EventRepository,
    readonly batches: BatchRepository,
    readonly origins: OriginRepository,
    readonly tasks: TaskRepository,
    readonly codes: CodeAllocator,
    readonly kv: KeyValueStore,
    readonly recorder: EventRecorder,
    readonly sync: SyncEngine,
    readonly auth: AuthService,
    readonly lineage: Lineage,
    readonly photos: PhotoStore,
  ) {}

  static async create(): Promise<FieldApp> {
    const db = await Database.open();
    const events = new EventRepository(db);
    const batches = new BatchRepository(db);
    const origins = new OriginRepository(db);
    const tasks = new TaskRepository(db);
    const codes = new CodeAllocator(db);
    const kv = new KeyValueStore(db);
    const attachments = new AttachmentRepository(db);
    const photos = new PhotoStore();
    let app: FieldApp | null = null;
    const api = config.useMockApi
      ? new MockFieldApi()
      : new HttpFieldApi(
          config.apiUrl,
          new EventWireFormat(() => app?.commodity ?? defaultCommodity),
        );

    const session = () => {
      const { token, deviceId } = useSessionStore.getState();

      return token && deviceId ? { token, deviceId } : null;
    };
    const sync = new SyncEngine(
      api,
      { events, batches, origins, tasks, codes, kv },
      session,
      () => void app?.auth.signOut(),
      new AttachmentUploader(api, attachments, (uri) => photos.exists(uri)),
    );
    const projector = new Projector(
      { events, batches, origins, tasks },
      () => app?.commodity.key ?? defaultCommodity.key,
    );
    const recorder = new EventRecorder(
      db,
      events,
      attachments,
      projector,
      () => {
        const { actor } = useSessionStore.getState();

        return { actorId: actor?.id ?? 'unknown', siteId: actor?.site?.id ?? null };
      },
      () => void sync.syncNow(),
    );
    const auth = new AuthService(api, db, kv, sync);

    app = new FieldApp(
      db,
      events,
      batches,
      origins,
      tasks,
      codes,
      kv,
      recorder,
      sync,
      auth,
      new Lineage(batches, origins),
      photos,
    );
    app.commodity = (await kv.get<Commodity>('commodity')) ?? defaultCommodity;
    await auth.restore();

    const language = await kv.get<Language>('language');

    if (language) {
      useLanguageStore.getState().setLanguage(language);
    }

    return app;
  }

  async reloadReference(): Promise<void> {
    this.commodity = (await this.kv.get<Commodity>('commodity')) ?? defaultCommodity;
  }

  get currentCommodity(): Commodity {
    return this.commodity;
  }
}
