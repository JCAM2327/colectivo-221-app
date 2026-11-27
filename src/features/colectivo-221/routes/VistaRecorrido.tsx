"use client";

import { useMemo } from "react";
import { AlertTriangle, BusFront, MapPinned } from "lucide-react";
import type { Parada, Sentido } from "@/features/colectivo-221/domain/types";
import { obtenerParadasPorSentido } from "@/features/colectivo-221/domain/datos";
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
  const paradas = useMemo(() => obtenerParadasPorSentido(sentidoSeleccionado), [sentidoSeleccionado]);
  return <section id="consulta" className="scroll-mt-5 rounded-[1.75rem] border border-slate-200 bg-white p-4 shadow-[0_12px_36px_rgba(15,23,42,.07)] sm:p-7">
    <div className="mb-5 flex items-start gap-3"><span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-[#087e75] text-white"><BusFront className="h-5 w-5" aria-hidden="true" /></span><div><h2 className="text-xl font-extrabold tracking-tight text-slate-950">¿Dónde esperás el colectivo 221?</h2><p className="mt-1 text-sm leading-5 text-slate-600">Buscá una calle, cruce o parada para consultar la información disponible.</p></div></div>
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1.15fr)_minmax(320px,.85fr)] lg:items-start">
      <div className="space-y-4"><SelectorSentido sentido={sentidoSeleccionado} onCambio={onCambioSentido} /><ListadoParadas sentido={sentidoSeleccionado} onSeleccionar={onSeleccionarParada} paradaSeleccionadaId={paradaSeleccionada?.id ?? null} /></div>
      <PanelParadaSeleccionada parada={paradaSeleccionada} onReportar={onReportar} />
    </div>
    <details className="mt-5 border-t border-slate-100 pt-4">
      <summary className="flex min-h-11 cursor-pointer list-none items-center gap-2 text-sm font-bold text-slate-700 marker:hidden"><MapPinned className="h-4 w-4 text-[#087e75]" aria-hidden="true" />Explorar mapa del recorrido <span className="ml-auto text-xs font-medium text-slate-500">Complementario</span></summary>
      <div className="mt-3"><div className="mb-3 flex items-start gap-2 rounded-xl bg-amber-50 p-3 text-xs leading-5 text-amber-900"><AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />El catálogo no tiene coordenadas verificadas ni geometría del recorrido. El mapa informa esta limitación y no dibuja ubicaciones estimadas.</div>{paradaSeleccionada ? <SeccionMapa paradas={paradas.filter((item) => item.variante === paradaSeleccionada.variante)} paradaSeleccionadaId={paradaSeleccionada.id} /> : <p className="rounded-xl bg-slate-50 p-4 text-sm text-slate-600">Elegí una parada para explorar su variante en el mapa.</p>}</div>
    </details>
    <p className="mt-4 border-t border-slate-100 pt-4 text-xs leading-5 text-slate-500">Catálogo de referencia extraído de una fuente de terceros; ninguna parada fue validada en campo. <a href="https://moovitapp.com/index/es-419/transporte_p%C3%BAblico-line-221-Mar_del_Plata-5055-1149591-720498-5" target="_blank" rel="noopener noreferrer" className="font-semibold text-[#087e75] underline">Ver fuente del catálogo</a>.</p>
  </section>;
}
