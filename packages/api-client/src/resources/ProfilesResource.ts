import type { DictionaryKey, PageQuery, Paginated, Profile, ProfileVersion } from '../types';
import { Resource } from './Resource';

export class ProfilesResource extends Resource {
  list(query: PageQuery = {}): Promise<Paginated<Profile>> {
    return this.http.getPage('/profiles', query);
  }

  version(id: string): Promise<ProfileVersion> {
    return this.http.get(`/profile-versions/${encodeURIComponent(id)}`);
  }

  dictionary(query: PageQuery = {}): Promise<Paginated<DictionaryKey>> {
    return this.http.getPage('/data-dictionary', query);
  }
}
