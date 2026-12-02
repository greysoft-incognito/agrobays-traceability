import type {
  DictionaryKey,
  DictionaryKeyChanges,
  NewDictionaryKey,
  PageQuery,
  Paginated,
  Profile,
  ProfileVersion,
} from '../types';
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

  addDictionaryKey(key: NewDictionaryKey): Promise<DictionaryKey> {
    return this.http.post('/data-dictionary', key);
  }

  /** Only keys the workspace owns change here; a profile's keys change with the profile. */
  updateDictionaryKey(key: string, changes: DictionaryKeyChanges): Promise<DictionaryKey> {
    return this.http.patch(`/data-dictionary/${encodeURIComponent(key)}`, changes);
  }
}
