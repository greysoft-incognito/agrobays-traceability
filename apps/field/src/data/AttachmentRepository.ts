import { DataBus } from './DataBus';
import { Repository } from './Repository';

export type AttachmentState = 'queued' | 'uploaded' | 'rejected';

export type Attachment = {
  id: string;
  event_id: string;
  uri: string;
  mime: string;
  state: AttachmentState;
  attempts: number;
  error: string | null;
  created_at: string;
  uploaded_at: string | null;
};

/** Photos taken with an entry, kept on the phone and queued for upload. */
export class AttachmentRepository extends Repository {
  private static readonly mimes: Record<string, string> = {
    jpg: 'image/jpeg',
    jpeg: 'image/jpeg',
    png: 'image/png',
    webp: 'image/webp',
    heic: 'image/heic',
  };

  async add(attachment: Pick<Attachment, 'id' | 'event_id' | 'uri' | 'created_at'>) {
    await this.db.run(
      'INSERT INTO attachments (id, event_id, uri, mime, created_at) VALUES (?, ?, ?, ?, ?)',
      [
        attachment.id,
        attachment.event_id,
        attachment.uri,
        AttachmentRepository.mimeOf(attachment.uri),
        attachment.created_at,
      ],
    );
  }

  static mimeOf(uri: string): string {
    const extension = /\.(\w+)(?:\?.*)?$/.exec(uri)?.[1].toLowerCase() ?? '';

    return AttachmentRepository.mimes[extension] ?? 'image/jpeg';
  }

  nextToUpload(limit: number): Promise<Attachment[]> {
    return this.db.all<Attachment>(
      `SELECT * FROM attachments WHERE state = 'queued' ORDER BY created_at ASC LIMIT ?`,
      [limit],
    );
  }

  forEvent(eventId: string): Promise<Attachment[]> {
    return this.db.all<Attachment>(
      'SELECT * FROM attachments WHERE event_id = ? ORDER BY created_at ASC LIMIT 20',
      [eventId],
    );
  }

  async queuedCount(): Promise<number> {
    const row = await this.db.first<{ total: number }>(
      `SELECT COUNT(*) AS total FROM attachments WHERE state = 'queued'`,
    );

    return row?.total ?? 0;
  }

  async markUploaded(id: string, at: string): Promise<void> {
    await this.db.run(
      `UPDATE attachments SET state = 'uploaded', uploaded_at = ?, error = NULL, attempts = attempts + 1 WHERE id = ?`,
      [at, id],
    );
    DataBus.emit('events');
  }

  /** A rejected photo is never retried; a failed one stays queued for the next sync. */
  async markFailed(id: string, error: string, rejected: boolean): Promise<void> {
    await this.db.run(
      'UPDATE attachments SET state = ?, error = ?, attempts = attempts + 1 WHERE id = ?',
      [rejected ? 'rejected' : 'queued', error, id],
    );
  }
}
