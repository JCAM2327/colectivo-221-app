"use client";

import { useEffect, useRef, useState } from "react";
import { MapPin } from "lucide-react";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import "./leaflet.css";
import type { Parada } from "@/features/colectivo-221/domain/types";
import type { PuntoRecorrido } from "@/features/colectivo-221/domain/types";

/** Icono simple de parada para Leaflet. */
const PARADA_ICON = L.divIcon({
  className: "parada-icon",
  html: `<svg width="16" height="16" viewBox="0 0 24 24" fill="#0f766e" stroke="#ffffff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="6"/></svg>`,
  iconSize: [16, 16],
  iconAnchor: [8, 8],
});

/** Componente interno que Leaflet monta cuando el mapa está listo. */
function MapaRecorridoInterno({
  paradas,
  paradaSeleccionadaId,
}: {
  paradas: Parada[];
  paradaSeleccionadaId: string | null;
}) {
  const map = useMap();
  const [fitDone, setFitDone] = useState(false);

  // Puntos del recorrido (solo paradas que tienen coordenadas)
  const puntosConCoords = paradas.filter((p) => p.lat != null && p.lng != null);

  // Si hay una parada seleccionada y tiene coordenadas, centrar el mapa en ella
  useEffect(() => {
    if (!map || fitDone) return;
    const parada = paradas.find((p) => p.id === paradaSeleccionadaId);
    const target =
      parada?.lat != null && parada?.lng != null ? ([parada.lat, parada.lng] as [number, number]) : undefined;
    if (target) {
      map.setView(target, 15);
      setFitDone(true);
    } else if (puntosConCoords.length > 0) {
      const bounds = puntosConCoords.map((p) => [p.lat!, p.lng!] as [number, number]);
      map.fitBounds(bounds, { padding: [40, 40] });
      setFitDone(true);
    }
  }, [map, paradas, paradaSeleccionadaId, fitDone, puntosConCoords.length]);

  if (!puntosConCoords.length) {
    return null; // Se renderiza placeholder desde el padre
  }

  const coordenadas = puntosConCoords.map((p) => [p.lat!, p.lng!] as [number, number]);

  return (
    <MapContainer
      center={coordenadas[0]}
      zoom={13}
      scrollWheelZoom={false}
      style={{ height: "100%", width: "100%", borderRadius: "8px", border: "1px solid var(--line)" }}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      {puntosConCoords.map((p) => (
        <Marker
          key={p.id}
          position={[p.lat!, p.lng!]}
          icon={PARADA_ICON}
        >
          <Popup>
            <div style={{ fontWeight: "600", fontSize: "0.875rem" }}>{p.nombre}</div>
            <div style={{ fontSize: "0.75rem", color: "#666" }}>
              Orden {p.orden} · variante {p.variante}
            </div>
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  );
}

/**
 * Mapa del recorrido de la línea 221.
 *
 * Sigue el patrón de Bondi MDP (leaflet + react-leaflet).
 * Si ninguna parada tiene coordenadas, muestra un aviso claro en lugar de
 * inventar posiciones GPS.
 */
export function MapaRecorrido({
  paradas,
  paradaSeleccionadaId,
}: {
  paradas: Parada[];
  paradaSeleccionadaId: string | null;
}) {
  const puntosConCoords = paradas.filter((p) => p.lat != null && p.lng != null);

  return (
    <>
      {puntosConCoords.length > 0 ? (
        <div style={{ position: "relative", width: "100%", height: "100%", minHeight: "300px" }}>
          <MapaRecorridoInterno paradas={paradas} paradaSeleccionadaId={paradaSeleccionadaId} />
        </div>
      ) : (
        <div
          className="rounded-control border-2 border-dashed border-line bg-surface-muted flex flex-col items-center justify-center text-muted relative overflow-hidden"
          style={{ minHeight: "300px", width: "100%" }}
        >
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-50">
            <MapPin className="h-8 w-8 text-slate-400" aria-hidden="true" />
          </div>
          <div className="relative z-10 text-center px-4">
            <p className="text-sm font-semibold text-ink mb-1">Mapa del recorrido — línea 221</p>
            <p className="text-xs">No hay coordenadas de paradas disponibles.</p>
            <p className="text-[0.72rem] mt-2 text-warning">
              El mapa se habilitará cuando haya coordenadas verificadas. No se muestran posiciones inventadas.
            </p>
          </div>
        </div>
      )}
    </>
  );
}
