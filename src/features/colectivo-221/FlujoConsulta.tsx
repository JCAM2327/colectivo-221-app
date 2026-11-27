"use client";

import { useState } from "react";
import type { Parada, Sentido } from "./domain/types";
import { SENTIDOS } from "./domain/types";
import { VistaRecorrido } from "./routes/VistaRecorrido";
import { ReporteForm } from "./reports/ReporteForm";

export function FlujoConsulta() {
  const [parada, setParada] = useState<Parada | null>(null);
  const [sentidoSinParada, setSentidoSinParada] = useState<Sentido>(SENTIDOS[0].value);
  const sentido = parada?.sentido ?? sentidoSinParada;
  const cambiarSentido = (s: Sentido) => { setSentidoSinParada(s); setParada(null); };
  const irAReporte = () => document.getElementById("reportar")?.scrollIntoView({ behavior: "smooth", block: "start" });
  return <>
    <div id="recorrido"><VistaRecorrido paradaSeleccionada={parada} sentidoSeleccionado={sentido} onSeleccionarParada={setParada} onCambioSentido={cambiarSentido} onReportar={irAReporte} /></div>
    <section id="reportar" className="mt-5 scroll-mt-5 rounded-3xl border border-slate-200 bg-white p-5 sm:p-7">
      <div className="mb-5"><p className="text-xs font-bold uppercase tracking-wider text-teal-800">Aporte opcional</p><h2 className="mt-1 text-lg font-extrabold tracking-tight text-slate-950">Reportar una situación</h2><p className="mt-1 text-sm text-slate-500">{parada ? `Línea 221 · ${parada.nombre} · ${sentido}` : "Elegí una parada arriba para completar el contexto automáticamente."}</p></div>
      <ReporteForm paradaContextual={parada} sentidoContextual={sentido} />
    </section>
  </>;
}
