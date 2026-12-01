import type {
  LotValidation,
  PageQuery,
  Paginated,
  ValidationRequest,
  ValidationRun,
} from '../types';
import { Resource } from './Resource';

export class ValidationResource extends Resource {
  run(request: ValidationRequest): Promise<ValidationRun> {
    return this.http.post('/validation-runs', request);
  }

  latest(batchCode: string, profileVersionId: string): Promise<ValidationRun> {
    return this.http.get('/validation-runs/latest', {
      batch_code: batchCode,
      profile_version_id: profileVersionId,
    });
  }

  lots(query: PageQuery & { profile_version_id?: string } = {}): Promise<Paginated<LotValidation>> {
    return this.http.getPage('/validation-runs/lots', query);
  }
}
