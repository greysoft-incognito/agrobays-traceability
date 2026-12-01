import type { DomainEvent, EventType, SyncFlag, SyncState } from '@/domain/events';
import { DataBus } from './DataBus';
import { Repository } from './Repository';

type EventRow = Omit<DomainEvent, 'payload' | 'flags'> & { payload: string; flags: string };

export type SyncCounts = { queued: number; flagged: number; rejected: number; accepted: number };

export type SyncResult = { id: string; state: SyncState; flags: SyncFlag[] };

/** Append-only outbox of everything captured on this phone. */
export class EventRepository extends Repository {
  async append(event: DomainEvent): Promise<void> {
    await this.db.run(
      `INSERT INTO events (id, type, stage, occurred_at, recorded_at, actor_id, site_id, payload, supersedes, schema_version, sync_state, flags, attempts)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0)`,
      [
        event.id,
        event.type,
        event.stage,
        event.occurred_at,
        event.recorded_at,
        event.actor_id,
        event.site_id,
        JSON.stringify(event.payload),
        event.supersedes,
        event.schema_version,
        event.sync_state,
        JSON.stringify(event.flags),
      ],
    );
  }

  async find(id: string): Promise<DomainEvent | null> {
    const row = await this.db.first<EventRow>('SELECT * FROM events WHERE id = ?', [id]);

    return row ? EventRepository.hydrate(row) : null;
  }

  async corrections(id: string, limit = 20): Promise<DomainEvent[]> {
    const rows = await this.db.all<EventRow>(
      'SELECT * FROM events WHERE supersedes = ? ORDER BY recorded_at ASC LIMIT ?',
      [id, limit],
    );

    return rows.map(EventRepository.hydrate);
  }

  /** The payload an entry currently stands at: its latest correction, else the original. */
  async effectivePayload(id: string, excludeId?: string): Promise<DomainEvent['payload'] | null> {
    const correction = await this.db.first<EventRow>(
      'SELECT * FROM events WHERE supersedes = ? AND id != ? ORDER BY recorded_at DESC LIMIT 1',
      [id, excludeId ?? ''],
    );

    if (correction) {
      const payload = Repository.json<{ corrected?: DomainEvent['payload'] }>(
        correction.payload,
        {},
      );

      return payload.corrected ?? null;
    }

    const original = await this.find(id);

    return original?.payload ?? null;
  }

  async nextToSync(limit: number): Promise<DomainEvent[]> {
    const rows = await this.db.all<EventRow>(
      `SELECT * FROM events WHERE sync_state IN ('queued', 'syncing') ORDER BY recorded_at ASC LIMIT ?`,
      [limit],
    );

    return rows.map(EventRepository.hydrate);
  }

  async byState(states: SyncState[], limit = 50): Promise<DomainEvent[]> {
    const marks = states.map(() => '?').join(', ');
    const rows = await this.db.all<EventRow>(
      `SELECT * FROM events WHERE sync_state IN (${marks}) ORDER BY recorded_at DESC LIMIT ?`,
      [...states, limit],
    );

    return rows.map(EventRepository.hydrate);
  }

  async needingAttention(limit = 50): Promise<DomainEvent[]> {
    const rows = await this.db.all<EventRow>(
      `SELECT e.* FROM events e
       WHERE e.sync_state IN ('flagged', 'rejected') AND e.resolution IS NULL
         AND e.type != 'entry.corrected'
         AND NOT EXISTS (SELECT 1 FROM events c WHERE c.supersedes = e.id AND c.sync_state != 'rejected')
       ORDER BY e.recorded_at DESC LIMIT ?`,
      [limit],
    );

    return rows.map(EventRepository.hydrate);
  }

  async counts(): Promise<SyncCounts> {
    const rows = await this.db.all<{ sync_state: SyncState; total: number }>(
      'SELECT sync_state, COUNT(*) AS total FROM events GROUP BY sync_state',
    );
    const counts: SyncCounts = { queued: 0, flagged: 0, rejected: 0, accepted: 0 };

    for (const row of rows) {
      if (row.sync_state === 'syncing') {
        counts.queued += row.total;
      } else {
        counts[row.sync_state] += row.total;
      }
    }

    return counts;
  }

  async markSyncing(ids: string[]): Promise<void> {
    if (ids.length === 0) {
      return;
    }

    const marks = ids.map(() => '?').join(', ');

    await this.db.run(
      `UPDATE events SET sync_state = 'syncing', attempts = attempts + 1 WHERE id IN (${marks})`,
      ids,
    );
    DataBus.emit('events');
  }

  async releaseSyncing(): Promise<void> {
    await this.db.run(`UPDATE events SET sync_state = 'queued' WHERE sync_state = 'syncing'`);
    DataBus.emit('events');
  }

  async applyResults(results: SyncResult[], syncedAt: string): Promise<void> {
    await this.db.transaction(async () => {
      for (const result of results) {
        await this.db.run(
          'UPDATE events SET sync_state = ?, flags = ?, synced_at = ? WHERE id = ?',
          [result.state, JSON.stringify(result.flags), syncedAt, result.id],
        );
      }
    });
    DataBus.emit('events');
  }

  async leaveFlagged(id: string): Promise<void> {
    await this.db.run(`UPDATE events SET resolution = 'left_flagged' WHERE id = ?`, [id]);
    DataBus.emit('events');
  }

  async forBatch(code: string, limit = 50): Promise<DomainEvent[]> {
    const rows = await this.db.all<EventRow>(
      `SELECT * FROM events WHERE payload LIKE ? ORDER BY occurred_at DESC LIMIT ?`,
      [`%"${code}"%`, limit],
    );

    return rows.map(EventRepository.hydrate);
  }

  /** The most recent event of a type whose payload mentions the code. */
  async latestFor<T extends EventType>(type: T, code: string): Promise<DomainEvent<T> | null> {
    const row = await this.db.first<EventRow>(
      `SELECT * FROM events WHERE type = ? AND payload LIKE ? ORDER BY occurred_at DESC LIMIT 1`,
      [type, `%"${code}"%`],
    );

    return row ? (EventRepository.hydrate(row) as DomainEvent<T>) : null;
  }

  private static hydrate(row: EventRow): DomainEvent {
    return {
      ...row,
      payload: Repository.json(row.payload, {} as DomainEvent['payload']),
      flags: Repository.json<SyncFlag[]>(row.flags, []),
    };
  }
}
