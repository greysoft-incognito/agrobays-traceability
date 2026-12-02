'use client';

import 'maplibre-gl/dist/maplibre-gl.css';
import { cn } from '@agrobays/ui/web';
import { Eraser, MousePointerClick, Undo2 } from 'lucide-react';
import type { GeoJSONSource, Map as MapLibreMap, Marker } from 'maplibre-gl';
import { useEffect, useRef, useState } from 'react';
import { loadMapLibre } from '@/lib/maplibre';

type LngLat = [number, number];

const fallbackStyle = {
  version: 8 as const,
  sources: {},
  layers: [{ id: 'bg', type: 'background' as const, paint: { 'background-color': '#16362A' } }],
};

const KADUNA: LngLat = [7.44, 10.51];

/** Keeps six decimals, about 10 cm, like a good GPS reading. */
const round = (value: number) => Math.round(value * 1e6) / 1e6;

/**
 * Map for placing an origin: one click sets a point, or each click adds a corner of a plot.
 * The chosen shape is posted as GeoJSON in a hidden `geometry` field. Remount it to change shape.
 */
export function GeometryPicker({
  shape,
  styleUrl,
  error,
}: {
  shape: 'point' | 'polygon';
  styleUrl: string;
  error?: string;
}) {
  const container = useRef<HTMLDivElement>(null);
  const map = useRef<MapLibreMap | null>(null);
  const marker = useRef<Marker | null>(null);
  const shapeRef = useRef(shape);
  const [points, setPoints] = useState<LngLat[]>([]);
  const [ready, setReady] = useState(false);
  const [offline, setOffline] = useState(false);

  useEffect(() => {
    let disposed = false;

    (async () => {
      const maplibregl = await loadMapLibre();

      if (disposed || !container.current) {
        return;
      }

      const instance = new maplibregl.Map({
        container: container.current,
        style: styleUrl,
        center: KADUNA,
        zoom: 11,
        attributionControl: { compact: true },
      });
      let loaded = false;

      const addLayers = () => {
        if (instance.getSource('plot')) {
          return;
        }

        instance.addSource('plot', {
          type: 'geojson',
          data: { type: 'FeatureCollection', features: [] },
        });
        instance.addLayer({
          id: 'plot-fill',
          type: 'fill',
          source: 'plot',
          filter: ['==', '$type', 'Polygon'],
          paint: { 'fill-color': '#C4EB6B', 'fill-opacity': 0.25 },
        });
        instance.addLayer({
          id: 'plot-line',
          type: 'line',
          source: 'plot',
          filter: ['!=', '$type', 'Point'],
          paint: { 'line-color': '#C4EB6B', 'line-width': 2.5 },
        });
        instance.addLayer({
          id: 'plot-corners',
          type: 'circle',
          source: 'plot',
          filter: ['==', '$type', 'Point'],
          paint: {
            'circle-radius': 6,
            'circle-color': '#C4EB6B',
            'circle-stroke-color': '#0F2A1F',
            'circle-stroke-width': 2.5,
          },
        });
        setReady(true);
      };

      instance.on('load', () => {
        loaded = true;
      });
      instance.on('styledata', () => {
        if (instance.isStyleLoaded()) {
          addLayers();
        }
      });
      instance.on('error', () => {
        if (!loaded) {
          loaded = true;
          setOffline(true);
          instance.setStyle(fallbackStyle);
        }
      });
      instance.on('click', (event) => {
        const point: LngLat = [round(event.lngLat.lng), round(event.lngLat.lat)];

        setPoints((current) => (shapeRef.current === 'point' ? [point] : [...current, point]));
      });
      instance.getCanvas().style.cursor = 'crosshair';
      instance.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'top-right');
      marker.current = new maplibregl.Marker({ color: '#C4EB6B' });
      map.current = instance;
    })();

    return () => {
      disposed = true;
      map.current?.remove();
      map.current = null;
    };
  }, [styleUrl]);

  useEffect(() => {
    const instance = map.current;

    if (!instance || !ready) {
      return;
    }

    const source = instance.getSource('plot') as GeoJSONSource | undefined;

    if (shape === 'point') {
      source?.setData({ type: 'FeatureCollection', features: [] });

      if (points[0]) {
        marker.current?.setLngLat(points[0]).addTo(instance);
      } else {
        marker.current?.remove();
      }

      return;
    }

    marker.current?.remove();
    source?.setData({
      type: 'FeatureCollection',
      features: [
        ...points.map((point) => ({
          type: 'Feature' as const,
          properties: {},
          geometry: { type: 'Point' as const, coordinates: point },
        })),
        ...(points.length >= 3
          ? [
              {
                type: 'Feature' as const,
                properties: {},
                geometry: { type: 'Polygon' as const, coordinates: [[...points, points[0]!]] },
              },
            ]
          : points.length === 2
            ? [
                {
                  type: 'Feature' as const,
                  properties: {},
                  geometry: { type: 'LineString' as const, coordinates: points },
                },
              ]
            : []),
      ],
    });
  }, [points, ready, shape]);

  const geometry =
    shape === 'point'
      ? points[0]
        ? { type: 'Point', coordinates: points[0] }
        : null
      : points.length >= 3
        ? { type: 'Polygon', coordinates: [[...points, points[0]]] }
        : null;

  const placeAt = (point: LngLat) => {
    setPoints([point]);
    map.current?.flyTo({ center: point, zoom: Math.max(map.current.getZoom(), 14) });
  };

  return (
    <div className="flex flex-col gap-3">
      <input type="hidden" name="geometry" value={geometry ? JSON.stringify(geometry) : ''} />

      <div
        className={cn(
          'relative h-[380px] overflow-hidden rounded-2xl bg-[#16362A]',
          error && 'shadow-[0_0_0_2px_rgba(161,42,32,.35)]',
        )}
      >
        <div ref={container} className="h-full w-full" />
        <div className="pointer-events-none absolute top-3 left-3 flex items-center gap-2 rounded-xl bg-forest/85 px-3 py-2 text-xs font-semibold text-white backdrop-blur">
          <MousePointerClick aria-hidden="true" size={14} className="text-lime" />
          {shape === 'point'
            ? 'Click where the farm or facility is'
            : `Click each corner of the plot · ${points.length} placed`}
        </div>
        {offline ? (
          <span className="absolute bottom-3 left-3 rounded-lg bg-forest/85 px-2.5 py-1 text-[11px] text-sage">
            Map tiles unavailable
          </span>
        ) : null}
      </div>

      <div className="flex flex-wrap items-center gap-3">
        {shape === 'point' ? (
          <Coordinates key={points[0]?.join(',') ?? 'empty'} point={points[0]} onPlace={placeAt} />
        ) : (
          <>
            <button
              type="button"
              disabled={!points.length}
              onClick={() => setPoints(points.slice(0, -1))}
              className="flex h-10 items-center gap-1.5 rounded-xl bg-subtle px-3.5 text-[13px] font-semibold text-ink-soft hover:bg-line-soft disabled:opacity-50"
            >
              <Undo2 aria-hidden="true" size={15} />
              Undo corner
            </button>
            <button
              type="button"
              disabled={!points.length}
              onClick={() => setPoints([])}
              className="flex h-10 items-center gap-1.5 rounded-xl bg-subtle px-3.5 text-[13px] font-semibold text-ink-soft hover:bg-line-soft disabled:opacity-50"
            >
              <Eraser aria-hidden="true" size={15} />
              Clear
            </button>
            <span className="text-[13px] text-muted">
              {points.length < 3
                ? 'A plot needs at least three corners.'
                : 'Plot closed. Add more corners or save.'}
            </span>
          </>
        )}
      </div>

      {error ? <span className="text-[13px] font-semibold text-danger-ink">{error}</span> : null}
    </div>
  );
}

/** Latitude and longitude typed from a GPS reading; the point moves once both are numbers. */
function Coordinates({
  point,
  onPlace,
}: {
  point: LngLat | undefined;
  onPlace: (point: LngLat) => void;
}) {
  const [lat, setLat] = useState(point ? String(point[1]) : '');
  const [lng, setLng] = useState(point ? String(point[0]) : '');

  const commit = () => {
    const next: LngLat = [Number(lng), Number(lat)];

    if (
      lat !== '' &&
      lng !== '' &&
      !next.some(Number.isNaN) &&
      (next[0] !== point?.[0] || next[1] !== point?.[1])
    ) {
      onPlace(next);
    }
  };

  return (
    <>
      <CoordinateInput label="Latitude" value={lat} onChange={setLat} onCommit={commit} />
      <CoordinateInput label="Longitude" value={lng} onChange={setLng} onCommit={commit} />
    </>
  );
}

function CoordinateInput({
  label,
  value,
  onChange,
  onCommit,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  onCommit: () => void;
}) {
  return (
    <label className="flex h-11 min-w-0 flex-1 items-center gap-2 rounded-xl bg-subtle px-3.5 text-[13px] font-semibold text-muted focus-within:bg-surface focus-within:shadow-[0_0_0_3px_rgba(196,235,107,.6)]">
      {label}
      <input
        type="number"
        step="any"
        inputMode="decimal"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        onBlur={onCommit}
        onKeyDown={(event) => {
          if (event.key === 'Enter') {
            event.preventDefault();
            onCommit();
          }
        }}
        className="h-full min-w-0 flex-1 border-0 bg-transparent font-mono text-sm text-ink outline-none"
      />
    </label>
  );
}
