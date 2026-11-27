"use client";

import { useEffect, useState } from "react";
import { BusFront, MapPin, MessageCircle, Clock3, Info } from "lucide-react";
import type { Parada, Reporte } from "@/features/colectivo-221/domain/types";
import { obtenerReporteUltimo } from "@/features/colectivo-221/services/reportes";

export function PanelParadaSeleccionada({ parada, onReportar }: { parada: Parada | null; onReportar: () => void }) {
  const [reporte, setReporte] = useState<Reporte | null>(null);

  useEffect(() => {
    if (!parada) { setReporte(null); return; }
    const actualizar = () => setReporte(obtenerReporteUltimo(parada.nombre, parada.sentido));
    actualizar();
    window.addEventListener("colectivo-221:reportes-actualizados", actualizar);
    return () => window.removeEventListener("colectivo-221:reportes-actualizados", actualizar);
  }, [parada]);

  if (!parada) return <div className="flex items-center gap-3 rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-4 text-sm text-slate-500"><BusFront className="h-5 w-5 text-[#087e75]" aria-hidden="true" />Elegí una parada para consultar la información disponible.</div>;

  const actualizado = reporte ? new Intl.DateTimeFormat("es-AR", { dateStyle: "short", timeStyle: "short" }).format(new Date(reporte.timestamp)) : null;

  return <section className="rounded-2xl border border-teal-200 bg-teal-50/70 p-4 sm:p-5" aria-live="polite">
    <div className="flex items-start gap-3"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white text-[#087e75]"><MapPin className="h-5 w-5" aria-hidden="true" /></span><div className="min-w-0"><p className="text-[11px] font-bold uppercase tracking-wider text-teal-800">Línea 221 · {parada.sentido}</p><h3 className="mt-1 text-base font-extrabold text-slate-950">{parada.nombre}</h3><p className="mt-1 text-xs text-slate-600">Variante {parada.variante} · parada de referencia {parada.validadaCampo ? "validada en campo" : "sin validar en campo"}.</p></div></div>

    <div className="mt-4 grid gap-2 sm:grid-cols-2">
      <div className="rounded-xl border border-white bg-white p-3"><p className="flex items-center gap-2 text-xs font-bold text-slate-800"><Clock3 className="h-4 w-4 text-[#087e75]" aria-hidden="true" />Llegada estimada</p><p className="mt-2 text-sm font-bold text-slate-900">Sin estimación disponible</p><p className="mt-1 text-xs leading-5 text-slate-600">No hay datos suficientes de paso y duración entre paradas para calcular una ETA.</p></div>
      <div className="rounded-xl border border-white bg-white p-3"><p className="flex items-center gap-2 text-xs font-bold text-slate-800"><Info className="h-4 w-4 text-[#087e75]" aria-hidden="true" />Horario programado</p><p className="mt-2 text-sm font-bold text-slate-900">Sin horarios verificados cargados</p><p className="mt-1 text-xs leading-5 text-slate-600">La aplicación no publica un horario oficial para esta parada.</p></div>
    </div>

    <div className="mt-2 rounded-xl border border-white bg-white p-3">
      <p className="text-xs font-bold text-slate-800">Último reporte ciudadano disponible</p>
      {reporte ? <><p className="mt-1 text-sm text-slate-700">“{reporte.estado}” · registrado {actualizado}</p><p className="mt-1 text-[11px] leading-4 text-slate-500">Fuente: reporte ciudadano guardado en este dispositivo. No confirma la ubicación actual del colectivo.</p></> : <p className="mt-1 text-sm text-slate-600">Todavía no hay reportes para esta parada y sentido.</p>}
    </div>
    <p className="mt-3 text-[11px] leading-4 text-slate-600">Catálogo de terceros pendiente de validación. Los reportes son aportes comunitarios; no son seguimiento en tiempo real.</p>
    <button type="button" onClick={onReportar} className="mt-3 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#087e75] px-4 py-3 text-sm font-bold text-white hover:bg-[#06665f] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 focus-visible:ring-offset-2"><MessageCircle className="h-4 w-4" aria-hidden="true" />Reportar situación en esta parada</button>
  </section>;
}
