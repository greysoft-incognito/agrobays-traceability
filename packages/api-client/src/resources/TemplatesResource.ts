import type { ContentTemplate, Paginated } from '../types';
import { Resource } from './Resource';

/** Content templates platform admins replace and reset, such as the certificate PDF and the crate page. */
export class TemplatesResource extends Resource {
  list(): Promise<Paginated<ContentTemplate>> {
    return this.http.getPage('/admin/templates');
  }

  find(key: string): Promise<ContentTemplate> {
    return this.http.get(this.path(key));
  }

  /** Replaces text fields; a field sent as null goes back to its default. */
  update(key: string, fields: Record<string, string | null>): Promise<ContentTemplate> {
    return this.http.patch(this.path(key), { fields });
  }

  /** Puts every field, images included, back to its default. */
  reset(key: string): Promise<ContentTemplate> {
    return this.http.delete(this.path(key));
  }

  uploadImage(key: string, field: string, image: Blob, name = 'image'): Promise<ContentTemplate> {
    const form = new FormData();

    form.append('image', image, image instanceof File ? image.name : name);

    return this.http.upload(this.imagePath(key, field), form);
  }

  removeImage(key: string, field: string): Promise<ContentTemplate> {
    return this.http.delete(this.imagePath(key, field));
  }

  image(key: string, field: string): Promise<Response> {
    return this.http.file(this.imagePath(key, field));
  }

  private path(key: string): string {
    return `/admin/templates/${encodeURIComponent(key)}`;
  }

  private imagePath(key: string, field: string): string {
    return `${this.path(key)}/images/${encodeURIComponent(field)}`;
  }
}
