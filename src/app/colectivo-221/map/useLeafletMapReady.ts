import { useCallback, useRef, useState } from "react";
import type { Map as LeafletMap, Layer } from "leaflet";

/**
 * Hook que expende una instancia de mapa Leaflet lista para usar.
 * Devuelve el mapa y una función para establecerlo una vez creado por
 * <MapContainer createMap={...}> de react-leaflet.
 */
export function useLeafletMapReady() {
  const [map, setMap] = useState<LeafletMap | null>(null);
  const layersRef = useRef<Layer[]>([]);

  const setMapInstance = useCallback((m: LeafletMap) => {
    setMap(m);
  }, []);

  const addLayer = useCallback((layer: Layer) => {
    layersRef.current.push(layer);
    if (map) {
      layer.addTo(map);
    }
  }, [map]);

  const removeLayer = useCallback((layer: Layer) => {
    if (map) {
      map.removeLayer(layer);
    }
    layersRef.current = layersRef.current.filter((l) => l !== layer);
  }, [map]);

  return { map, setMap: setMapInstance, addLayer, removeLayer };
}
