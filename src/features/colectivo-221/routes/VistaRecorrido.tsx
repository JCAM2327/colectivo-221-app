"use client";

import { useState, useMemo } from "react";
import { AlertTriangle, BusFront } from "lucide-react";
import type { Parada, Sentido } from "@/features/colectivo-221/domain/types";
import { SENTIDOS } from "@/features/colectivo-221/domain/types";
import { obtenerParadaPorId, obtenerParadasPorSentido, VARIANTE_POR_DEFECTO } from "@/features/colectivo-221/domain/datos";
import { SelectorSentido } from "./SelectorSentido";
import { ListadoParadas } from "./ListadoParadas";
import { PanelParadaSeleccionada } from "./PanelParadaSeleccionada";
import { SeccionMapa } from "../maps/SeccionMapa";

export function VistaRecorrido() {
  const [sentidoSeleccionado, setSentidoSeleccionado] = useState<Sentido>(SENTIDOS[0].value);
  const [paradaSeleccionadaId, setParadaSeleccionadaId] = useState<string | null>(null);
  const paradas = useMemo<Parada[]>(() => obtenerParadasPorSentido(sentidoSeleccionado, VARIANTE_POR_DEFECTO), [sentidoSeleccionado]);
  const paradaSeleccionada = useMemo<Parada | null>(() => paradaSeleccionadaId ? obtenerParadaPorId(paradaSeleccionadaId) ?? null : null, [paradaSeleccionadaId]);

  return (
    <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-[0_8px_28px_rgba(15,23,42,.045)]">
      <div className="flex flex-col gap-4 border-b border-slate-100 px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-7">
        <div className="flex items-center gap-3">
          <span className="grid h-11 w-11 place-items-center rounded-2xl bg-[#087e75] text-white"><BusFront className="h-5 w-5" aria-hidden="true" /></span>
          <div><h2 className="text-lg font-extrabold tracking-tight text-slate-950">Recorrido y paradas</h2><p className="mt-0.5 text-xs text-slate-500">Mar del Plata <span className="px-1 text-[#087e75]">↔</span> Santa Clara del Mar</p></div>
        </div>
        <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-800 ring-1 ring-amber-200"><AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" /> Datos de referencia</span>
      </div>

      <div className="grid gap-5 p-4 sm:p-6 lg:grid-cols-[minmax(300px,0.8fr)_minmax(0,1.5fr)]">
        <div className="min-w-0 space-y-4">
          <SelectorSentido sentido={sentidoSeleccionado} onCambio={(sentido) => { setSentidoSeleccionado(sentido); setParadaSeleccionadaId(null); }} />
          <ListadoParadas sentido={sentidoSeleccionado} onSeleccionar={(parada) => setParadaSeleccionadaId(parada.id)} paradaSeleccionadaId={paradaSeleccionadaId} />
          <PanelParadaSeleccionada parada={paradaSeleccionada} />
        </div>
        <div className="min-w-0"><SeccionMapa paradas={paradas} paradaSeleccionadaId={paradaSeleccionadaId} /></div>
      </div>

      <div className="border-t border-slate-100 bg-slate-50 px-5 py-4 text-xs leading-5 text-slate-500 sm:px-7">
        Las paradas provienen del catálogo de referencia de la línea 221 (PDF de terceros) y no fueron validadas en campo. Fuente: <a href="https://moovitapp.com/index/es-419/transporte_p%C3%BAblico-line-221-Mar_del_Plata-5055-1149591-720498-5" target="_blank" rel="noopener noreferrer" className="font-semibold text-[#087e75] underline underline-offset-2">Moovit</a>.
      </div>
    </section>
  );
}
