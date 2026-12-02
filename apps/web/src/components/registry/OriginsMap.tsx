'use client';

import 'maplibre-gl/dist/maplibre-gl.css';
import type { Origin } from '@agrobays/api-client';
import { useEffect, useRef, useState } from 'react';
import { loadMapLibre } from '@/lib/maplibre';

type Props = {
  origins: Origin[];
  styleUrl: string;
};

const pinColors = { high: '#C4EB6B', low: '#F2C14E', none: '#FFFFFF' } as const;

/** Offline fallback: the brand backdrop without tiles, so pins still show if the tile host is unreachable. */
const fallbackStyle = {
  version: 8 as const,
  sources: {},
  layers: [{ id: 'bg', type: 'background' as const, paint: { 'background-color': '#16362A' } }],
};

function pinElement(origin: Origin): HTMLElement {
  const pin = document.createElement('span');
  pin.setAttribute('role', 'img');
  pin.setAttribute('aria-label', `${origin.name}, ${origin.precision.level} precision`);
  pin.title = origin.name;
  pin.style.cssText = [
    'width:30px',
    'height:30px',
    'border-radius:15px 15px 15px 4px',
    'transform:rotate(-45deg)',
    `background:${pinColors[origin.precision.level]}`,
    'box-shadow:0 6px 14px rgba(0,0,0,.35)',
    'border:3px solid #0F2A1F',
    'cursor:pointer',
  ].join(';');

  return pin;
}

/** MapLibre map of origin points; the only part of the app that renders in the browser. */
export function OriginsMap({ origins, styleUrl }: Props) {
  const container = useRef<HTMLDivElement>(null);
  const [offline, setOffline] = useState(false);

  useEffect(() => {
    let disposed = false;
    let cleanup: (() => void) | undefined;

    (async () => {
      const maplibregl = await loadMapLibre();

      if (disposed || !container.current) {
        return;
      }

      const points = origins.flatMap((origin) =>
        origin.geometry?.type === 'Point' ? [{ origin, lngLat: origin.geometry.coordinates }] : [],
      );

      const map = new maplibregl.Map({
        container: container.current,
        style: styleUrl,
        center: points[0]?.lngLat ?? [7.44, 10.51],
        zoom: 10,
        attributionControl: { compact: true },
      });

      let loaded = false;
      map.on('load', () => {
        loaded = true;
      });
      map.on('error', () => {
        if (!loaded) {
          loaded = true;
          setOffline(true);
          map.setStyle(fallbackStyle);
        }
      });

      map.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'top-right');

      for (const { origin, lngLat } of points) {
        new maplibregl.Marker({ element: pinElement(origin), anchor: 'bottom' })
          .setLngLat(lngLat)
          .setPopup(new maplibregl.Popup({ offset: 24, closeButton: false }).setText(`${origin.name} · ${origin.code}`))
          .addTo(map);
      }

      if (points.length > 1) {
        const bounds = new maplibregl.LngLatBounds();
        points.forEach(({ lngLat }) => bounds.extend(lngLat));
        map.fitBounds(bounds, {
          padding: { top: 60, right: 70, bottom: 120, left: 60 },
          maxZoom: 13,
          duration: 0,
        });
      }

      cleanup = () => map.remove();
    })();

    return () => {
      disposed = true;
      cleanup?.();
    };
  }, [origins, styleUrl]);

  return (
    <section
      aria-label="Map of origins"
      className="relative min-h-[420px] min-w-0 flex-[2_1_340px] overflow-hidden rounded-card bg-[#16362A] shadow-card"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(rgba(196,235,107,.14)_1px,transparent_1px)] bg-[length:22px_22px]"
      />
      <div className="absolute inset-0">
        <div ref={container} className="h-full w-full" />
      </div>
      <div className="pointer-events-none absolute right-4 bottom-4 left-4 flex flex-wrap gap-3.5 rounded-[14px] bg-forest/85 px-3.5 py-3 text-xs text-white backdrop-blur">
        {(
          [
            ['high', 'High precision'],
            ['low', 'Low precision'],
            ['none', 'Facility'],
          ] as const
        ).map(([level, label]) => (
          <span key={level} className="flex items-center gap-1.5">
            <span className="size-2.5 rounded-full" style={{ background: pinColors[level] }} />
            {label}
          </span>
        ))}
        <span className="ml-auto text-sage">{offline ? 'Map tiles unavailable' : 'MapLibre · Kaduna'}</span>
      </div>
    </section>
  );
}
