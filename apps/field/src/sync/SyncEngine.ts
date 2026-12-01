import * as Network from 'expo-network';

import type { BatchRepository } from '@/data/BatchRepository';
import type { CodeAllocator } from '@/data/CodeAllocator';
import type { EventRepository, SyncResult } from '@/data/EventRepository';
import type { KeyValueStore } from '@/data/KeyValueStore';
import type { OriginRepository } from '@/data/OriginRepository';
import type { TaskRepository } from '@/data/TaskRepository';
import { config } from '@/lib/config';
import type { AttachmentUploader } from './AttachmentUploader';
import { useSyncStatusStore } from './syncStatus';
import { ApiError, type Bootstrap, type FieldApi, type PushEvent } from './types';

type Repos = {
  events: EventRepository;
  batches: BatchRepository;
  origins: OriginRepository;
  tasks: TaskRepository;
  codes: CodeAllocator;
  kv: KeyValueStore;
};

type Session = { token: string; deviceId: string } | null;

/** Pushes queued events in bounded batches and pulls reference data whenever the phone has signal. */
export class SyncEngine {
  private running: Promise<void> | null = null;
  private timer: ReturnType<typeof setInterval> | null = null;
  private unsubscribe: (() => void) | null = null;

  constructor(
    private readonly api: FieldApi,
    private readonly repos: Repos,
    private readonly session: () => Session,
    private readonly onUnauthorized: () => void,
    private readonly uploader: AttachmentUploader,
  ) {}

  async start(): Promise<void> {
    await this.repos.events.releaseSyncing();
    await this.refreshCounts();

    const state = await Network.getNetworkStateAsync().catch(() => null);

    this.setOnline(SyncEngine.isOnline(state));

    const subscription = Network.addNetworkStateListener((next) => {
      const online = SyncEngine.isOnline(next);

      this.setOnline(online);

      if (online) {
        void this.syncNow();
      }
    });

    this.unsubscribe = () => subscription.remove();
    this.timer = setInterval(() => void this.syncNow(), config.syncIntervalMs);

    void this.syncNow();
  }

  stop(): void {
    this.unsubscribe?.();
    this.unsubscribe = null;

    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }

  syncNow(): Promise<void> {
    if (!this.running) {
      this.running = this.run().finally(() => {
        this.running = null;
      });
    }

    return this.running;
  }

  async refreshCounts(): Promise<void> {
    const counts = await this.repos.events.counts();
    const attention = await this.repos.events.needingAttention(100);

    useSyncStatusStore.setState({ pending: counts.queued, flagged: attention.length });
  }

  async applyBootstrap(data: Bootstrap): Promise<void> {
    const { origins, batches, tasks, codes, kv } = this.repos;

    for (const origin of data.origins) {
      await origins.upsert(origin);
    }

    for (const batch of data.batches) {
      await batches.upsert(batch);
    }

    if (data.tasks.length > 0) {
      await tasks.replaceAll(data.tasks);
    }

    await codes.reserve(data.code_ranges);
    await kv.set('actor', data.actor);
    await kv.set('commodity', data.commodity);
    await kv.set('hygiene_checks', data.hygiene_checks);
    await kv.set('buyers', data.buyers);
    await kv.set('vehicles', data.vehicles);
    await kv.set('cursor', data.cursor);
  }

  private async run(): Promise<void> {
    const session = this.session();
    const status = useSyncStatusStore.getState();

    if (!session || !status.online) {
      await this.refreshCounts();

      return;
    }

    useSyncStatusStore.setState({ syncing: true, error: null });

    try {
      await this.push(session);
      await this.pull(session);
      await this.uploader.run(session.token, session.deviceId);
      useSyncStatusStore.setState({ lastSyncedAt: new Date().toISOString() });
      await this.repos.kv.set('last_synced_at', new Date().toISOString());
    } catch (error) {
      await this.repos.events.releaseSyncing();

      if (error instanceof ApiError && error.isAuth) {
        this.onUnauthorized();
      }

      if (error instanceof ApiError && error.isNetwork) {
        this.setOnline(false);
      }

      useSyncStatusStore.setState({
        error: error instanceof Error ? error.message : 'Sync failed',
      });
    } finally {
      useSyncStatusStore.setState({ syncing: false, progress: null });
      await this.refreshCounts();
    }
  }

  private async push(session: NonNullable<Session>): Promise<void> {
    const { events } = this.repos;
    const total = (await events.counts()).queued;
    let done = 0;

    while (true) {
      const batch = await events.nextToSync(config.syncBatchSize);

      if (batch.length === 0) {
        return;
      }

      useSyncStatusStore.setState({
        progress: { done, total: Math.max(total, done + batch.length) },
      });
      await events.markSyncing(batch.map((event) => event.id));

      const waiting = Math.max(0, (await events.counts()).queued - batch.length);
      const results = await this.api.pushEvents(
        session.token,
        session.deviceId,
        batch.map(SyncEngine.toPush),
        waiting,
      );
      const mapped: SyncResult[] = results.map((result) => ({
        id: result.id,
        state: result.status === 'duplicate' ? 'accepted' : result.status,
        flags: result.flags,
      }));

      await events.applyResults(mapped, new Date().toISOString());
      done += batch.length;
      useSyncStatusStore.setState({ progress: { done, total: Math.max(total, done) } });
      await this.refreshCounts();
    }
  }

  private async pull(session: NonNullable<Session>): Promise<void> {
    const cursor = await this.repos.kv.get<string>('cursor');
    const data = await this.api.bootstrap(session.token, session.deviceId, cursor);

    await this.applyBootstrap(data);
  }

  private setOnline(online: boolean): void {
    if (useSyncStatusStore.getState().online !== online) {
      useSyncStatusStore.setState({ online });
    }
  }

  private static isOnline(state: Network.NetworkState | null): boolean {
    if (!state) {
      return true;
    }

    return state.isConnected !== false && state.isInternetReachable !== false;
  }

  private static toPush(event: PushEvent): PushEvent {
    return {
      id: event.id,
      type: event.type,
      stage: event.stage,
      occurred_at: event.occurred_at,
      recorded_at: event.recorded_at,
      actor_id: event.actor_id,
      site_id: event.site_id,
      payload: event.payload,
      supersedes: event.supersedes,
      schema_version: event.schema_version,
    };
  }
}
