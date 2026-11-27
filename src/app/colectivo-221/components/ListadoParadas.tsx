"use client";

import { BusFront, MapPin, ChevronRight } from "lucide-react";
import type { Parada, Sentido } from "@/app/colectivo-221/core/types";

/* ============================================================================
   DATOS DE DEMOSTRACIÓN — SOLO PARA PRUEBAS DE INTERFAZ
   Estos datos NO son oficiales, NO están verificados y NO representan
   paradas reales de la línea 221. Se usan únicamente para validar
   la interacción de selectores y paneles.
   
   Fuente futura para datos reales: assets/img/paradas.pdf
   (PDF generado por Moovit con el mapa y paradas de la línea 221;
    es un recurso de terceros, no información oficial).
   ============================================================================ */
export const PARADAS_DEMO: Parada[] = [
  { id: "demo-mdp-1", nombre: "Plaza San Martín", sentido: "Mar del Plata → Santa Clara", orden: 1 },
  { id: "demo-mdp-2", nombre: "Av. Libertad y Colón", sentido: "Mar del Plata → Santa Clara", orden: 2 },
  { id: "demo-mdp-3", nombre: "Centro Comercial", sentido: "Mar del Plata → Santa Clara", orden: 3 },
  { id: "demo-mdp-4", nombre: "Terminal de Ómnibus", sentido: "Mar del Plata → Santa Clara", orden: 4 },
  { id: "demo-mdp-5", nombre: "Ruta 226 km 12", sentido: "Mar del Plata → Santa Clara", orden: 5 },
  { id: "demo-mdp-6", nombre: "Santa Clara del Mar (Final)", sentido: "Mar del Plata → Santa Clara", orden: 6 },
  { id: "demo-sc-1", nombre: "Santa Clara del Mar (Inicio)", sentido: "Santa Clara → Mar del Plata", orden: 1 },
  { id: "demo-sc-2", nombre: "Ruta 226 km 12", sentido: "Santa Clara → Mar del Plata", orden: 2 },
  { id: "demo-sc-3", nombre: "Terminal de Ómnibus", sentido: "Santa Clara → Mar del Plata", orden: 3 },
  { id: "demo-sc-4", nombre: "Centro Comercial", sentido: "Santa Clara → Mar del Plata", orden: 4 },
  { id: "demo-sc-5", nombre: "Av. Libertad y Colón", sentido: "Santa Clara → Mar del Plata", orden: 5 },
  { id: "demo-sc-6", nombre: "Plaza San Martín", sentido: "Santa Clara → Mar del Plata", orden: 6 },
];

function paradasPorSentido(sentido: Sentido): Parada[] {
  return PARADAS_DEMO
    .filter((p) => p.sentido === sentido)
    .sort((a, b) => a.orden - b.orden);
}

interface ListadoParadasProps {
  sentido: Sentido;
  onSeleccionar: (parada: Parada) => void;
  paradaSeleccionadaId: string | null;
}

export function ListadoParadas({
  sentido,
  onSeleccionar,
  paradaSeleccionadaId,
}: ListadoParadasProps) {
  const paradas = paradasPorSentido(sentido);

  if (paradas.length === 0) {
    return (
      <div className="rounded-panel border border-line bg-surface p-5 sm:p-6 shadow-card">
        <h3 className="text-sm font-bold text-ink mb-3 flex items-center gap-2">
          <MapPin className="h-4 w-4 text-accent" aria-hidden="true" />
          Paradas del recorrido
        </h3>
        <div className="rounded-control border border-line bg-surface-muted p-6 text-center text-muted">
          <BusFront className="h-6 w-6 mx-auto mb-2 opacity-40" aria-hidden="true" />
          <p className="text-sm">No hay paradas registradas para este sentido.</p>
          <p className="text-[0.8rem] mt-1">
            Los datos de paradas aún no están cargados.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-panel border border-line bg-surface p-5 sm:p-6 shadow-card">
      <h3 className="text-sm font-bold text-ink mb-3 flex items-center gap-2">
        <MapPin className="h-4 w-4 text-accent" aria-hidden="true" />
        Paradas del recorrido
      </h3>
      <ul className="space-y-2 max-h-[400px] overflow-y-auto pr-2">
        {paradas.map((p) => {
          const estaSeleccionada = paradaSeleccionadaId === p.id;
          return (
            <button
              key={p.id}
              onClick={() => onSeleccionar(p)}
              className={`w-full flex items-center justify-between gap-3 rounded-control border px-3 py-2.5 text-sm transition-colors ${
                estaSeleccionada
                  ? "border-accent bg-accent-soft text-accent-contrast"
                  : "border-line bg-surface text-ink hover:border-line-strong hover:bg-surface-muted"
              }`}
            >
              <div className="flex items-center gap-2 flex-1 min-w-0">
                <span className="text-[0.72rem] font-medium text-muted block">
                  {p.orden}°
                </span>
                <span className="font-medium truncate">{p.nombre}</span>
                <span className="ml-auto text-[0.7rem] font-semibold text-muted">
                  DEMO
                </span>
              </div>
              <ChevronRight
                className={`h-3.5 w-3.5 transition-transform ${estaSeleccionada ? "rotate-90" : ""}`}
                aria-hidden="true"
              />
            </button>
          );
        })}
      </ul>
      <p className="mt-3 text-[0.8rem] text-muted">
        {paradas.length} parada{paradas.length === 1 ? "" : "s"} de
        demostración para este sentido.
      </p>
    </div>
  );
}
