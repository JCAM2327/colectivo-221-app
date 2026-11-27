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
    <section id="reportar" className="mt-7 scroll-mt-6 rounded-3xl border border-slate-200 bg-white p-5 shadow-[0_8px_28px_rgba(15,23,42,.045)] sm:p-7">
      <div className="mb-5"><h2 className="text-lg font-extrabold tracking-tight text-slate-950">¿Qué está sucediendo?</h2><p className="mt-1 text-sm text-slate-500">{parada ? `Línea 221 · ${parada.nombre} · ${sentido}` : "Elegí una parada para compartir un reporte ciudadano."}</p></div>
      <ReporteForm paradaContextual={parada} sentidoContextual={sentido} />
    </section>
  </>;
}
