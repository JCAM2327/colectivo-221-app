"use client";

import { useState, useCallback, useMemo, useEffect } from "react";
import { Bus, Send, AlertCircle, CheckCircle2 } from "lucide-react";
import { registrarReporte } from "@/features/colectivo-221/services/reportes";
import type { Parada, Sentido, EstadoReporte } from "@/features/colectivo-221/domain/types";
import { ESTADOS_REPORTE, SENTIDOS } from "@/features/colectivo-221/domain/types";
import { obtenerParadasPorSentido, VARIANTE_POR_DEFECTO } from "@/features/colectivo-221/domain/datos";
import { selectClass, buttonPrimary, buttonSecondary } from "@/lib/styles";

export function ReporteForm({ paradaContextual = null, sentidoContextual = SENTIDOS[0].value }: { paradaContextual?: Parada | null; sentidoContextual?: Sentido } = {}) {
  const [paradaManual, setParadaManual] = useState<Parada | null>(null);
  const [busqueda, setBusqueda] = useState("");
  const [sentidoManual, setSentidoManual] = useState<Sentido>(sentidoContextual);
  const [estado, setEstado] = useState<EstadoReporte>(ESTADOS_REPORTE[0].value);
  const [comentario, setComentario] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [exito, setExito] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const parada = paradaContextual ?? paradaManual;
  const sentido = paradaContextual?.sentido ?? (paradaManual?.sentido ?? sentidoManual);
  const opciones = useMemo(() => obtenerParadasPorSentido(sentido, VARIANTE_POR_DEFECTO).filter((p) => !busqueda || p.nombre.toLocaleLowerCase("es").includes(busqueda.toLocaleLowerCase("es"))).slice(0, 30), [sentido, busqueda]);
  useEffect(() => {
    setSentidoManual(sentidoContextual);
    if (paradaContextual) { setParadaManual(null); setBusqueda(""); setExito(false); }
  }, [paradaContextual, sentidoContextual]);
  const handleSubmit = useCallback(async (e: React.FormEvent) => {
    e.preventDefault(); setEnviando(true); setError(null);
    try {
      if (!parada) { setError("Seleccioná una parada del catálogo."); return; }
      registrarReporte({ parada: parada.nombre, sentido, estado, comentario: comentario.trim() || undefined });
      window.dispatchEvent(new Event("colectivo-221:reportes-actualizados"));
      setExito(true); setComentario("");
      if (!paradaContextual) { setParadaManual(null); setBusqueda(""); }
    } catch { setError("No se pudo guardar el reporte. Intentalo nuevamente."); }
    finally { setEnviando(false); }
  }, [parada, sentido, estado, comentario, paradaContextual]);

  if (exito) return <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5 text-center text-emerald-900"><CheckCircle2 className="mx-auto h-8 w-8" aria-hidden="true" /><h3 className="mt-2 font-bold">Informe enviado</h3><p className="mt-1 text-sm">Quedó guardado en este dispositivo.</p><button onClick={() => setExito(false)} className={`${buttonSecondary} mt-4`}>Enviar otro informe</button></div>;

  return <form onSubmit={handleSubmit} className="space-y-4">
    <div className="rounded-xl bg-slate-50 p-3 text-sm"><p className="font-bold text-slate-800">Línea 221 · {sentido}</p>{parada ? <p className="mt-1 text-slate-600">Parada: {parada.nombre}</p> : <p className="mt-1 text-slate-500">Seleccioná la parada donde ocurre la situación.</p>}<p className="mt-1 text-xs text-slate-500">Fecha y hora: se registran al enviar.</p></div>
    {!paradaContextual && <><div className="grid gap-3 sm:grid-cols-2"><label className="space-y-2 text-sm font-semibold text-slate-800">Sentido<select className={selectClass} value={sentidoManual} onChange={(e) => { setSentidoManual(e.target.value as Sentido); setParadaManual(null); setBusqueda(""); }} >{SENTIDOS.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}</select></label><label className="space-y-2 text-sm font-semibold text-slate-800">Buscar parada<input className="h-10 w-full rounded-control border border-line bg-surface px-3 text-sm font-medium text-ink" value={paradaManual?.nombre ?? busqueda} onChange={(e) => { setParadaManual(null); setBusqueda(e.target.value); }} placeholder="Nombre o calle" /><span className="sr-only">Resultados de paradas</span>{!paradaManual && <select aria-label="Resultados de paradas" className={selectClass} value="" onChange={(e) => { const p = opciones.find((x) => x.id === e.target.value); if (p) { setParadaManual(p); setBusqueda(p.nombre); } }}><option value="" disabled>Elegí una parada</option>{opciones.map((p) => <option key={p.id} value={p.id}>{p.nombre}</option>)}</select>}</label></div></>}
    <label className="block space-y-2 text-sm font-semibold text-slate-800">{paradaContextual ? "¿Qué está sucediendo?" : "Estado"}<select className={selectClass} value={estado} onChange={(e) => setEstado(e.target.value as EstadoReporte)}>{ESTADOS_REPORTE.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}</select></label>
    <label className="block space-y-2 text-sm font-semibold text-slate-800">Comentario <span className="font-normal text-slate-500">(opcional)</span><textarea value={comentario} onChange={(e) => setComentario(e.target.value)} maxLength={300} rows={2} placeholder="Agregá un detalle útil" className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-normal outline-none focus:border-[#087e75] focus:ring-2 focus:ring-teal-100" /></label>
    {error && <div role="alert" className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"><AlertCircle className="h-4 w-4" aria-hidden="true" />{error}</div>}
    <button type="submit" disabled={enviando} className={buttonPrimary}>{enviando ? <><Bus className="h-4 w-4 animate-spin" aria-hidden="true" />Enviando…</> : <><Send className="h-4 w-4" aria-hidden="true" />Enviar informe</>}</button>
    <p className="text-xs text-muted">Se guarda en este navegador. No se solicita GPS ni ubicación precisa.</p>
  </form>;
}
