import type { GeoPoint } from '@/domain/events';

const EARTH_RADIUS_M = 6_371_008.8;
const toRad = (deg: number) => (deg * Math.PI) / 180;

/** A farm boundary built point by point while walking it. */
export class BoundaryWalk {
  static readonly closeWithinMeters = 10;

  private constructor(
    readonly points: readonly GeoPoint[],
    readonly closed: boolean,
  ) {}

  static start(): BoundaryWalk {
    return new BoundaryWalk([], false);
  }

  add(point: GeoPoint): BoundaryWalk {
    if (this.closed) {
      return this;
    }

    if (
      this.points.length >= 3 &&
      BoundaryWalk.distance(point, this.points[0]) <= BoundaryWalk.closeWithinMeters
    ) {
      return new BoundaryWalk(this.points, true);
    }

    return new BoundaryWalk([...this.points, point], false);
  }

  undo(): BoundaryWalk {
    if (this.closed) {
      return new BoundaryWalk(this.points, false);
    }

    return new BoundaryWalk(this.points.slice(0, -1), false);
  }

  close(): BoundaryWalk {
    return this.points.length >= 3 ? new BoundaryWalk(this.points, true) : this;
  }

  get canClose(): boolean {
    return this.points.length >= 3;
  }

  /** Metres from a position back to the first point, or null before the walk starts. */
  distanceToStart(position: GeoPoint): number | null {
    return this.points.length ? BoundaryWalk.distance(position, this.points[0]) : null;
  }

  get walkedMeters(): number {
    let total = 0;

    for (let i = 1; i < this.points.length; i++) {
      total += BoundaryWalk.distance(this.points[i - 1], this.points[i]);
    }

    return total;
  }

  get areaHectares(): number {
    return BoundaryWalk.area(this.points) / 10_000;
  }

  /** Worst GPS accuracy among the points, which is the precision the boundary can honestly claim. */
  get accuracyMeters(): number | null {
    const values = this.points.map((p) => p.accuracy).filter((a): a is number => a !== null);

    return values.length ? Math.max(...values) : null;
  }

  static distance(a: GeoPoint, b: GeoPoint): number {
    const dLat = toRad(b.latitude - a.latitude);
    const dLon = toRad(b.longitude - a.longitude);
    const h =
      Math.sin(dLat / 2) ** 2 +
      Math.cos(toRad(a.latitude)) * Math.cos(toRad(b.latitude)) * Math.sin(dLon / 2) ** 2;

    return 2 * EARTH_RADIUS_M * Math.asin(Math.min(1, Math.sqrt(h)));
  }

  /** Polygon area in square metres on a local equirectangular projection, accurate at farm scale. */
  static area(points: readonly GeoPoint[]): number {
    if (points.length < 3) {
      return 0;
    }

    const lat0 = toRad(points.reduce((sum, p) => sum + p.latitude, 0) / points.length);
    const xy = points.map((p) => [
      toRad(p.longitude) * Math.cos(lat0) * EARTH_RADIUS_M,
      toRad(p.latitude) * EARTH_RADIUS_M,
    ]);
    let sum = 0;

    for (let i = 0; i < xy.length; i++) {
      const [x1, y1] = xy[i];
      const [x2, y2] = xy[(i + 1) % xy.length];

      sum += x1 * y2 - x2 * y1;
    }

    return Math.abs(sum) / 2;
  }
}
