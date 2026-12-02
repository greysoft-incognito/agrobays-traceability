import type { Attachment } from '@/data/AttachmentRepository';
import { ApiError, type FieldApi } from './types';

type Queue = {
  nextToUpload(limit: number): Promise<Attachment[]>;
  markUploaded(id: string, at: string): Promise<void>;
  markFailed(id: string, error: string, rejected: boolean): Promise<void>;
};

/** Uploads queued photos one at a time, in bounded batches, keeping the phone's copy. */
export class AttachmentUploader {
  constructor(
    private readonly api: FieldApi,
    private readonly queue: Queue,
    private readonly exists: (uri: string) => boolean,
    private readonly batchSize = 10,
  ) {}

  /** Stops at the first failure worth retrying and rethrows it; rejected photos are set aside. */
  async run(token: string, deviceId: string): Promise<number> {
    let uploaded = 0;

    while (true) {
      const batch = await this.queue.nextToUpload(this.batchSize);

      if (batch.length === 0) {
        return uploaded;
      }

      for (const attachment of batch) {
        if (!this.exists(attachment.uri)) {
          await this.queue.markFailed(attachment.id, 'The photo is no longer on this phone', true);
          continue;
        }

        try {
          await this.api.uploadAttachment(token, deviceId, {
            id: attachment.id,
            event_id: attachment.event_id,
            uri: attachment.uri,
            mime: attachment.mime,
          });
          await this.queue.markUploaded(attachment.id, new Date().toISOString());
          uploaded++;
        } catch (error) {
          const message = error instanceof Error ? error.message : 'Upload failed';
          const rejected = error instanceof ApiError && error.isPermanent;

          await this.queue.markFailed(attachment.id, message, rejected);

          if (!rejected) {
            throw error;
          }
        }
      }
    }
  }
}
