import type { ConfigurationEntry, ConfigurationValues } from '../types';
import { Resource } from './Resource';

/** Platform-wide runtime settings, readable and writable by platform admins only. */
export class ConfigurationsResource extends Resource {
  list(): Promise<ConfigurationEntry[]> {
    return this.http.get('/admin/configurations');
  }

  /** Saves the given keys and answers with every setting as it now stands. */
  save(values: ConfigurationValues): Promise<ConfigurationEntry[]> {
    return this.http.post('/admin/configurations', values);
  }
}
