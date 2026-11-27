"use client";

import { useMemo } from "react";
import { AlertTriangle, BusFront } from "lucide-react";
import type { Parada, Sentido } from "@/features/colectivo-221/domain/types";
import { SENTIDOS } from "@/features/colectivo-221/domain/types";
import { obtenerParadasPorSentido, VARIANTE_POR_DEFECTO } from "@/features/colectivo-221/domain/datos";
import { SelectorSentido } from "./SelectorSentido";
import { ListadoParadas } from "./ListadoParadas";
import { PanelParadaSeleccionada } from "./PanelParadaSeleccionada";
import { SeccionMapa } from "../maps/SeccionMapa";

export function VistaRecorrido({ paradaSeleccionada, sentidoSeleccionado, onSeleccionarParada, onCambioSentido, onReportar }: {
  paradaSeleccionada: Parada | null;
  sentidoSeleccionado: Sentido;
  onSeleccionarParada: (parada: Parada) => void;
  onCambioSentido: (sentido: Sentido) => void;
  onReportar: () => void;
}) {
  const paradas = useMemo(() => obtenerParadasPorSentido(sentidoSeleccionado, VARIANTE_POR_DEFECTO), [sentidoSeleccionado]);
  return <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-[0_8px_28px_rgba(15,23,42,.045)]">
    <div className="flex flex-col gap-3 border-b border-slate-100 px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-7"><div className="flex items-center gap-3"><span className="grid h-11 w-11 place-items-center rounded-2xl bg-[#087e75] text-white"><BusFront className="h-5 w-5" aria-hidden="true" /></span><div><h2 className="text-lg font-extrabold tracking-tight text-slate-950">Recorrido y paradas</h2><p className="text-xs text-slate-500">Mar del Plata ↔ Santa Clara del Mar</p></div></div><span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-800"><AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />Datos de referencia</span></div>
    <div className="grid gap-4 p-4 sm:p-6 lg:grid-cols-[minmax(300px,.85fr)_minmax(0,1.15fr)]"><div className="min-w-0 space-y-3"><SelectorSentido sentido={sentidoSeleccionado} onCambio={onCambioSentido} /><ListadoParadas sentido={sentidoSeleccionado} onSeleccionar={onSeleccionarParada} paradaSeleccionadaId={paradaSeleccionada?.id ?? null} /><PanelParadaSeleccionada parada={paradaSeleccionada} onReportar={onReportar} /></div><div className="min-w-0"><SeccionMapa paradas={paradas} paradaSeleccionadaId={paradaSeleccionada?.id ?? null} /></div></div>
    <div className="border-t border-slate-100 bg-slate-50 px-5 py-4 text-xs leading-5 text-slate-500 sm:px-7">Las paradas provienen de un catálogo de terceros (PDF de Moovit), sin validación en campo. <a href="https://moovitapp.com/index/es-419/transporte_p%C3%BAblico-line-221-Mar_del_Plata-5055-1149591-720498-5" target="_blank" rel="noopener noreferrer" className="font-semibold text-[#087e75] underline">Ver fuente</a>.</div>
  </section>;
}
