import type { Attachment, PageQuery, Paginated } from '../types';
import { Resource } from './Resource';

export const ATTACHMENT_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'application/pdf'];

/** Largest file the API accepts, in bytes. */
export const ATTACHMENT_MAX_BYTES = 10 * 1024 * 1024;

/** Evidence photos and documents. A retried upload with the same `id` is stored once. */
export class AttachmentsResource extends Resource {
  upload(file: Blob, options: { id?: string; eventId?: string; name?: string } = {}): Promise<Attachment> {
    const form = new FormData();

    form.append('file', file, options.name ?? (file instanceof File ? file.name : 'evidence'));

    if (options.id) {
      form.append('id', options.id);
    }

    if (options.eventId) {
      form.append('event_id', options.eventId);
    }

    return this.http.upload('/attachments', form);
  }

  forEvent(eventId: string, query: PageQuery = {}): Promise<Paginated<Attachment>> {
    return this.http.getPage('/attachments', { ...query, event_id: eventId });
  }

  find(id: string): Promise<Attachment> {
    return this.http.get(`/attachments/${encodeURIComponent(id)}`);
  }

  download(id: string): Promise<Response> {
    return this.http.file(`/attachments/${encodeURIComponent(id)}/download`);
  }
}
