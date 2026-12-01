/**
 * Loads MapLibre in the browser with its worker served by the bundler. MapLibre looks for the
 * worker next to its own module, which the bundle does not keep, so data layers never load
 * without this.
 */
export async function loadMapLibre() {
  const maplibregl = await import('maplibre-gl');

  maplibregl.setWorkerUrl(new URL('maplibre-gl/dist/maplibre-gl-worker.mjs', import.meta.url).href);

  return maplibregl;
}
