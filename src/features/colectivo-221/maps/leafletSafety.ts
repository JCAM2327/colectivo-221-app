import type { Map as LeafletMap } from "leaflet";

export function isMapUsable(map: LeafletMap | null | undefined): map is LeafletMap {
  const candidate = map as unknown as { _loaded?: boolean; _mapPane?: unknown } | null | undefined;
  return Boolean(candidate && candidate._loaded && candidate._mapPane);
}

export function stopMapSafely(map: LeafletMap | null | undefined): void {
  if (!isMapUsable(map)) return;
  try {
    map.stop();
  } catch {
    // El mapa puede estar desmontándose.
  }
}
