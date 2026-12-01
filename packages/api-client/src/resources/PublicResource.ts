import type { PublicCrate } from '../types';
import { Resource } from './Resource';

export class PublicResource extends Resource {
  crate(code: string): Promise<PublicCrate> {
    return this.http.get(`/public/crates/${encodeURIComponent(code)}`);
  }
}
