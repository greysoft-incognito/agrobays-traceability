import * as Location from 'expo-location';
import { useEffect, useState } from 'react';

import type { GeoPoint } from '@/domain/events';

export type GpsState = {
  position: GeoPoint | null;
  status: 'waiting' | 'live' | 'denied' | 'unavailable';
};

/** Watches the phone's position at high accuracy while the screen is open. */
export function useGps(): GpsState {
  const [state, setState] = useState<GpsState>({ position: null, status: 'waiting' });

  useEffect(() => {
    let subscription: Location.LocationSubscription | null = null;
    let cancelled = false;

    (async () => {
      const permission = await Location.requestForegroundPermissionsAsync().catch(() => null);

      if (!permission || permission.status !== 'granted') {
        setState({ position: null, status: 'denied' });

        return;
      }

      try {
        subscription = await Location.watchPositionAsync(
          {
            accuracy: Location.Accuracy.BestForNavigation,
            distanceInterval: 1,
            timeInterval: 2000,
          },
          (location) => {
            if (!cancelled) {
              setState({
                status: 'live',
                position: {
                  latitude: location.coords.latitude,
                  longitude: location.coords.longitude,
                  accuracy: location.coords.accuracy ?? null,
                },
              });
            }
          },
        );
      } catch {
        setState({ position: null, status: 'unavailable' });
      }
    })();

    return () => {
      cancelled = true;
      subscription?.remove();
    };
  }, []);

  return state;
}

export function formatAccuracy(position: GeoPoint | null): string {
  return position?.accuracy != null ? `±${Math.round(position.accuracy)} m` : '';
}

export function formatDistance(meters: number): string {
  return meters >= 1000 ? `${(meters / 1000).toFixed(1)} km` : `${Math.round(meters)} m`;
}
