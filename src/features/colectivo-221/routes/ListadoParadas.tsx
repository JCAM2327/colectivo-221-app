"use client";

import { useMemo, useState } from "react";
import { BusFront, MapPin, Search, ChevronRight } from "lucide-react";
import type { Parada, Sentido } from "@/features/colectivo-221/domain/types";
import { obtenerParadasPorSentido, obtenerFuenteParadas } from "@/features/colectivo-221/domain/datos";

interface Props {
  sentido: Sentido;
  onSeleccionar: (parada: Parada) => void;
  paradaSeleccionadaId: string | null;
}

export function ListadoParadas({ sentido, onSeleccionar, paradaSeleccionadaId }: Props) {
  const [busqueda, setBusqueda] = useState("");
  const paradas = useMemo(() => obtenerParadasPorSentido(sentido), [sentido]);
  const resultados = useMemo(() => {
    const normalizar = (value: string) => value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase("es");
    const terminos = normalizar(busqueda).split(/\s+(?:y|e|x|&)\s+|\s+/).filter(Boolean);
    return (terminos.length ? paradas.filter((p) => terminos.every((termino) => normalizar(p.nombre).includes(termino))) : []).slice(0, 8);
  }, [busqueda, paradas]);
  const fuente = obtenerFuenteParadas();

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5" aria-label="Buscar parada">
      <h3 className="mb-1 flex items-center gap-2 text-sm font-bold text-slate-900"><MapPin className="h-4 w-4 text-[#087e75]" aria-hidden="true" />Buscar por calle, cruce o parada</h3>
      <p className="mb-3 text-xs text-slate-500">Escribí una o más calles y elegí una coincidencia del catálogo.</p>
      <label className="relative block">
        <span className="sr-only">Buscar por nombre de parada o calle</span>
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
        <input value={busqueda} onChange={(e) => setBusqueda(e.target.value)} placeholder="Ej.: Colón, Colón y Mitre" className="h-12 w-full rounded-xl border border-slate-300 bg-slate-50 pl-10 pr-3 text-sm text-slate-900 outline-none focus:border-[#087e75] focus:ring-2 focus:ring-teal-100" />
      </label>
      <ul className="mt-3 max-h-[340px] space-y-1 overflow-y-auto pr-1" aria-label="Resultados de paradas">
        {resultados.map((p) => {
          const active = paradaSeleccionadaId === p.id;
          const nombreVariante = { MCo: "Mar de Cobo", SC: "Santa Clara", MCh: "Mar Chiquita" }[p.variante];
          return <li key={p.id}><button type="button" aria-pressed={active} onClick={() => onSeleccionar(p)} className={`flex min-h-12 w-full items-center justify-between gap-2 rounded-xl border px-3 py-2 text-left text-sm transition ${active ? "border-[#087e75] bg-teal-50 text-teal-950" : "border-transparent text-slate-700 hover:border-slate-200 hover:bg-slate-50"}`}><span className="min-w-0"><span className="mr-2 text-xs text-slate-400">{p.orden}.</span><span className="font-semibold">{p.nombre}</span><span className="ml-2 inline-block rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600">Variante {nombreVariante}</span></span><ChevronRight className="h-4 w-4 shrink-0" aria-hidden="true" /></button></li>;
        })}
        {busqueda.trim() && resultados.length === 0 && <li className="px-3 py-5 text-center text-sm text-slate-600">No encontramos ese cruce en el catálogo de la línea 221. Probá con una sola calle o con otro nombre.</li>}
        {!busqueda.trim() && <li className="px-3 py-5 text-center text-sm text-slate-500">Ingresá una calle o intersección para ver paradas.</li>}
      </ul>
      <p className="mt-2 text-[11px] leading-4 text-slate-500">{resultados.length ? `Mostrando hasta ${resultados.length} coincidencias` : ""} · Catálogo de terceros sin validar en campo · Fuente: {fuente.nombre}.</p>
    </section>
  );
}
