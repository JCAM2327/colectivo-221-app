"use client";

import dynamic from "next/dynamic";
import { MapPin } from "lucide-react";
import type { Parada } from "@/features/colectivo-221/domain/types";

// Leaflet accede a `window` al importarse, así que el mapa no puede
// pre-renderizarse en el servidor: se carga solo en el cliente.
const MapaRecorrido = dynamic(
  () => import("./MapaRecorrido").then((mod) => mod.MapaRecorrido),
  {
    ssr: false,
    loading: () => (
      <div
        className="rounded-control border-2 border-dashed border-line bg-surface-muted flex items-center justify-center text-xs text-muted"
        style={{ minHeight: "300px" }}
      >
        Cargando mapa…
      </div>
    ),
  }
);


export function SeccionMapa({ paradas, paradaSeleccionadaId }: { paradas: Parada[]; paradaSeleccionadaId: string | null }) {
  return (
    <div className="rounded-panel border border-line bg-surface p-5 sm:p-6 shadow-card">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-bold text-ink flex items-center gap-2">
          <MapPin className="h-4 w-4 text-accent" aria-hidden="true" />
          Mapa del recorrido
        </h3>
        <span className="text-[0.7rem] font-bold text-warning uppercase tracking-wider">
          Placeholder hasta tener coordenadas
        </span>
      </div>
      <MapaRecorrido paradas={paradas} paradaSeleccionadaId={paradaSeleccionadaId} />
    </div>
  );
}
