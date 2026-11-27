"use client";

import { BusFront, MapPin, MessageCircle, Clock3 } from "lucide-react";
import type { Parada } from "@/features/colectivo-221/domain/types";
import { estimarLlegadaParaParada } from "@/features/colectivo-221/services/reportes";

export function PanelParadaSeleccionada({ parada, onReportar }: { parada: Parada | null; onReportar: () => void }) {
  if (!parada) return <div className="flex items-center gap-3 rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-4 text-sm text-slate-500"><BusFront className="h-5 w-5 text-[#087e75]" aria-hidden="true" />Elegí una parada para consultar la información disponible.</div>;
  const consulta = estimarLlegadaParaParada(parada.nombre, parada.sentido);
  return <section className="rounded-2xl border border-teal-200 bg-teal-50/70 p-4" aria-live="polite">
    <div className="flex items-start gap-3"><span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-white text-[#087e75]"><MapPin className="h-4 w-4" aria-hidden="true" /></span><div className="min-w-0"><p className="text-[10px] font-bold uppercase tracking-wider text-teal-800">Línea 221 · {parada.sentido}</p><p className="mt-1 text-sm font-bold text-slate-900">{parada.nombre}</p><p className="mt-1 text-xs text-slate-600">Parada de referencia {parada.validadaCampo ? "validada en campo" : "sin validar en campo"}.</p></div></div>
    <div className="mt-3 rounded-xl border border-white bg-white p-3"><p className="flex items-center gap-2 text-xs font-bold text-slate-800"><Clock3 className="h-4 w-4 text-[#087e75]" aria-hidden="true" />Consulta de llegada</p><p className="mt-1 text-sm leading-5 text-slate-600">{consulta.estimado}</p><p className="mt-2 text-[11px] font-semibold text-amber-800">Información comunitaria; no es un dato oficial ni seguimiento en tiempo real.</p></div>
    <button type="button" onClick={onReportar} className="mt-3 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#087e75] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#06665f] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 focus-visible:ring-offset-2"><MessageCircle className="h-4 w-4" aria-hidden="true" />Reportar situación</button>
  </section>;
}
