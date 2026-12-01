import type { Commodity, NewCommodity, PageQuery, Paginated } from '../types';
import { Resource } from './Resource';

/** The commodities a workspace trades. */
export class CommoditiesResource extends Resource {
  list(query: PageQuery = {}): Promise<Paginated<Commodity>> {
    return this.http.getPage('/commodities', query);
  }

  create(commodity: NewCommodity): Promise<Commodity> {
    return this.http.post('/commodities', commodity);
  }

  /** The key stays fixed; the unit too once batches use it. */
  update(key: string, commodity: NewCommodity): Promise<Commodity> {
    return this.http.patch(`/commodities/${encodeURIComponent(key)}`, commodity);
  }
}
