import { describe, expect, it } from 'vitest';
import { RegistryMapper } from '../src/mappers/RegistryMapper';
import type { ApiActor, ApiOrigin } from '../src/types';

const mapper = new RegistryMapper();

const actor: ApiActor = {
  id: 'act_1',
  code: 'ACT-0001',
  type: 'producer',
  roles: ['producer'],
  pseudonym: 'FA-1A1',
  verification_status: 'verified',
  verified_at: null,
  discloses_name_publicly: false,
  site_id: null,
  user_id: null,
  created_at: null,
  updated_at: null,
};

const origin: ApiOrigin = {
  id: 'org_1',
  code: 'ORG-0001',
  name: 'Farm',
  kind: 'facility',
  actor_id: 'act_1',
  site_id: null,
  geometry: { type: 'Point', coordinates: [7.418012, 10.474031] },
  accuracy_m: 6,
  capture_method: 'gps',
  area_ha: null,
  created_at: null,
};

describe('RegistryMapper', () => {
  it('shows the legal name only when the API sends the identity', () => {
    const named = mapper.actor({
      ...actor,
      identity: { legal_name: 'Danjuma Layers Farm', phone: null, documents: [] },
    });
    const hidden = mapper.actor(actor);

    expect(named).toMatchObject({ display_name: 'Danjuma Layers Farm', identified: true, can_sign_in: false });
    expect(hidden).toMatchObject({ display_name: 'Actor FA-1A1', identified: false });
  });

  it('grades origin precision from coordinate decimals and GPS accuracy', () => {
    expect(mapper.origin(origin).precision).toEqual({
      decimal_places: 6,
      accuracy_m: 6,
      level: 'high',
    });
    expect(mapper.origin({ ...origin, accuracy_m: 40 }).precision.level).toBe('low');
    expect(
      mapper.origin({ ...origin, geometry: { type: 'Point', coordinates: [7.3654, 10.5531] } })
        .precision.level,
    ).toBe('low');
    expect(mapper.origin({ ...origin, capture_method: 'imported' })).toMatchObject({
      kind_label: 'Named facility',
      precision: { decimal_places: null, level: 'none' },
    });
  });

  it('names an origin by its code when the API withholds the name', () => {
    expect(mapper.origin({ ...origin, name: null }).name).toBe(origin.code);
    expect(mapper.origin(origin).name).toBe(origin.name);
  });

  it('reads verification counts from the summary', () => {
    const summary = mapper.actorSummary({
      total: 5,
      by_type: {},
      by_verification_status: { verified: 4, unverified: 1 },
    });

    expect(summary).toEqual({ total: 5, verified: 4, unverified: 1 });
  });
});
