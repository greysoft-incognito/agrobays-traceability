import type {
  Actor,
  ActorSummary,
  ApiActor,
  ApiActorSummary,
  ApiOrigin,
  GeoPoint,
  GeoPolygon,
  Origin,
  PrecisionLevel,
} from '../types';

/** Turns registry resources from the API into the shapes the apps display. */
export class RegistryMapper {
  /** Fewest coordinate decimals that still count as high precision (about 1 m). */
  static readonly HIGH_PRECISION_PLACES = 5;

  /** Largest GPS accuracy, in metres, that still counts as high precision. */
  static readonly HIGH_PRECISION_ACCURACY_M = 20;

  actor(actor: ApiActor): Actor {
    const legalName = actor.identity?.legal_name ?? null;

    return {
      id: actor.id,
      code: actor.code,
      type: actor.type,
      pseudonym: actor.pseudonym,
      verification_status: actor.verification_status,
      roles: actor.roles,
      verified_at: actor.verified_at,
      site_name: actor.site?.name ?? null,
      display_name: legalName ?? `Actor ${actor.pseudonym}`,
      identified: legalName !== null,
      can_sign_in: actor.user_id !== null,
    };
  }

  actorSummary(summary: ApiActorSummary): ActorSummary {
    const byStatus = summary.by_verification_status;

    return {
      total: summary.total,
      verified: byStatus.verified ?? 0,
      unverified: byStatus.unverified ?? 0,
    };
  }

  origin(origin: ApiOrigin): Origin {
    const { actor: _actor, ...rest } = origin;
    const places =
      origin.capture_method === 'gps' ? this.decimalPlaces(origin.geometry.coordinates) : null;

    return {
      ...rest,
      name: origin.name ?? origin.code,
      geometry: origin.geometry as GeoPoint | GeoPolygon,
      kind_label: this.kindLabel(origin),
      precision: {
        decimal_places: places,
        accuracy_m: origin.accuracy_m,
        level: this.precisionLevel(places, origin.accuracy_m),
      },
    };
  }

  private kindLabel(origin: ApiOrigin): string {
    if (origin.kind === 'polygon') {
      return 'Plot boundary';
    }

    if (origin.kind === 'point') {
      return 'GPS point';
    }

    return origin.capture_method === 'gps' ? 'Facility point' : 'Named facility';
  }

  private precisionLevel(places: number | null, accuracy: number | null): PrecisionLevel {
    if (places === null) {
      return 'none';
    }

    const preciseEnough = places >= RegistryMapper.HIGH_PRECISION_PLACES;
    const accurateEnough =
      accuracy === null || accuracy <= RegistryMapper.HIGH_PRECISION_ACCURACY_M;

    return preciseEnough && accurateEnough ? 'high' : 'low';
  }

  /** Smallest number of decimals across all coordinates, as typed by the device. */
  private decimalPlaces(coordinates: unknown[]): number | null {
    const values = (coordinates as unknown[])
      .flat(3)
      .filter((value): value is number => typeof value === 'number');

    if (!values.length) {
      return null;
    }

    return Math.min(...values.map((value) => (String(value).split('.')[1] ?? '').length));
  }
}
