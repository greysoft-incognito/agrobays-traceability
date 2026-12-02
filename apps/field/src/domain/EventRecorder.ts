import type { AttachmentRepository } from '@/data/AttachmentRepository';
import type { Database } from '@/data/Database';
import { DataBus } from '@/data/DataBus';
import type { EventRepository } from '@/data/EventRepository';
import { uuidv7 } from '@/lib/uuid';
import {
  eventStages,
  SCHEMA_VERSION,
  type CorrectableType,
  type DomainEvent,
  type EventPayloads,
  type EventType,
} from './events';
import type { Projector } from './Projector';

export type Attribution = { actorId: string; siteId: string | null };

/** `photos` are local file URIs queued for upload with the entry. */
type RecordOptions = { occurredAt?: Date; supersedes?: string | null; photos?: string[] };

/** The only way the app writes field data: append an event and update the local projection together. */
export class EventRecorder {
  constructor(
    private readonly db: Database,
    private readonly events: EventRepository,
    private readonly attachments: AttachmentRepository,
    private readonly projector: Projector,
    private readonly attribution: () => Attribution,
    private readonly onRecorded: () => void,
  ) {}

  async record<T extends EventType>(
    type: T,
    payload: EventPayloads[T],
    options: RecordOptions = {},
  ): Promise<DomainEvent<T>> {
    const now = new Date();
    const { actorId, siteId } = this.attribution();
    const event: DomainEvent<T> = {
      id: uuidv7(now.getTime()),
      type,
      stage: eventStages[type],
      occurred_at: (options.occurredAt ?? now).toISOString(),
      recorded_at: now.toISOString(),
      actor_id: actorId,
      site_id: siteId,
      payload,
      supersedes: options.supersedes ?? null,
      schema_version: SCHEMA_VERSION,
      sync_state: 'queued',
      flags: [],
      attempts: 0,
      synced_at: null,
      resolution: null,
    };

    await this.db.transaction(async () => {
      await this.events.append(event);
      await this.projector.apply(event);

      for (const uri of options.photos ?? []) {
        await this.attachments.add({
          id: uuidv7(now.getTime()),
          event_id: event.id,
          uri,
          created_at: event.recorded_at,
        });
      }
    });

    DataBus.emit('events');
    this.onRecorded();

    return event;
  }

  async correct<T extends CorrectableType>(
    original: DomainEvent<T>,
    corrected: EventPayloads[T],
    reason: EventPayloads['entry.corrected']['reason'],
    note: string | null = null,
  ) {
    return this.record(
      'entry.corrected',
      { reason, note, original_type: original.type, corrected },
      { supersedes: original.id },
    );
  }
}
