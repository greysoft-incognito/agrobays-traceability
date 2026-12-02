import type { PublicCrate, PublicTemplate } from '../types';
import { Resource } from './Resource';

export class PublicResource extends Resource {
  crate(code: string): Promise<PublicCrate> {
    return this.http.get(`/public/crates/${encodeURIComponent(code)}`);
  }

  /** A public template's text with placeholders filled in, such as `crate_page`. */
  template<T extends PublicTemplate = PublicTemplate>(key: string): Promise<T> {
    return this.http.get(`/public/templates/${encodeURIComponent(key)}`);
  }
}
