import { BoundaryWalk } from './BoundaryWalk';

const point = (latitude: number, longitude: number, accuracy = 4) => ({
  latitude,
  longitude,
  accuracy,
});

describe('BoundaryWalk', () => {
  it('measures a 100 m square as about one hectare', () => {
    const d = 100 / 111_320;
    const walk = BoundaryWalk.start()
      .add(point(10, 7))
      .add(point(10, 7 + d / Math.cos((10 * Math.PI) / 180)))
      .add(point(10 + d, 7 + d / Math.cos((10 * Math.PI) / 180)))
      .add(point(10 + d, 7))
      .close();

    expect(walk.closed).toBe(true);
    expect(walk.areaHectares).toBeCloseTo(1, 1);
  });

  it('closes on its own when the walker returns within 10 m of the start', () => {
    const walk = BoundaryWalk.start()
      .add(point(10, 7))
      .add(point(10.001, 7))
      .add(point(10.001, 7.001))
      .add(point(10.00003, 7.00002));

    expect(walk.closed).toBe(true);
    expect(walk.points).toHaveLength(3);
  });

  it('reports the worst point accuracy as the boundary precision', () => {
    const walk = BoundaryWalk.start()
      .add(point(10, 7, 3))
      .add(point(10.001, 7, 9))
      .add(point(10.001, 7.001, 5));

    expect(walk.accuracyMeters).toBe(9);
  });

  it('undo reopens a closed boundary before removing points', () => {
    const closed = BoundaryWalk.start()
      .add(point(10, 7))
      .add(point(10.001, 7))
      .add(point(10.001, 7.001))
      .close();

    expect(closed.undo().closed).toBe(false);
    expect(closed.undo().points).toHaveLength(3);
    expect(closed.undo().undo().points).toHaveLength(2);
  });
});
