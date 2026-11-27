import { useCallback, useRef, useState } from "react";
import type { Map as LeafletMap, Layer } from "leaflet";

export function useLeafletMapReady() {
  const [map, setMap] = useState<LeafletMap | null>(null);
  const layersRef = useRef<Layer[]>([]);

  const setMapInstance = useCallback((instance: LeafletMap) => setMap(instance), []);
  const addLayer = useCallback((layer: Layer) => {
    layersRef.current.push(layer);
    if (map) layer.addTo(map);
  }, [map]);
  const removeLayer = useCallback((layer: Layer) => {
    if (map) map.removeLayer(layer);
    layersRef.current = layersRef.current.filter((item) => item !== layer);
  }, [map]);

  return { map, setMap: setMapInstance, addLayer, removeLayer };
}
