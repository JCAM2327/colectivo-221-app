"use client";

import { useMemo, useState } from "react";
import { AlertCircle, CheckCircle2, Send } from "lucide-react";
import { PARADAS_221 } from "../domain/data/paradas";
import { registrarObservacionPaso } from "../domain/observaciones";
import { SENTIDOS, type Sentido } from "../domain/types";
import { buttonPrimary, selectClass } from "@/lib/styles";

function ahoraLocal(): string {
  const d = new Date(Date.now() - new Date().getTimezoneOffset() * 60_000);
  return d.toISOString().slice(0, 16);
}

export function ObservacionPasoForm() {
  const [sentido, setSentido] = useState<Sentido>(SENTIDOS[0].value);
  const [paradaId, setParadaId] = useState("");
  const [observadoEn, setObservadoEn] = useState(ahoraLocal);
  const [mensaje, setMensaje] = useState("");
  const [error, setError] = useState("");
  const paradas = useMemo(() => PARADAS_221.filter((p) => p.sentido === sentido), [sentido]);

  function submit(e: React.FormEvent) {
    e.preventDefault(); setError(""); setMensaje("");
    try {
      const item = registrarObservacionPaso({ paradaId, sentido, observadoEn: new Date(observadoEn).toISOString() }, PARADAS_221);
      setMensaje(item.estadoValidacion === "sospechosa"
        ? "Guardada en este dispositivo y marcada como sospechosa por posible duplicado."
        : "Observación guardada en este dispositivo, pendiente de validación.");
    } catch (e) { setError(e instanceof Error ? e.message : "No se pudo guardar la observación."); }
  }

  return <form onSubmit={submit} className="space-y-4">
    <div className="grid gap-3 sm:grid-cols-2">
      <label className="space-y-2 text-sm font-semibold text-ink">Sentido
        <select className={selectClass} value={sentido} onChange={(e) => { setSentido(e.target.value as Sentido); setParadaId(""); }}>
          {SENTIDOS.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
        </select>
      </label>
      <label className="space-y-2 text-sm font-semibold text-ink">Parada
        <select className={selectClass} required value={paradaId} onChange={(e) => setParadaId(e.target.value)}>
          <option value="">Elegí una parada del catálogo</option>
          {paradas.map((p) => <option key={p.id} value={p.id}>{p.nombre} · {p.variante}</option>)}
        </select>
      </label>
    </div>
    <label className="block space-y-2 text-sm font-semibold text-ink">¿A qué hora lo viste pasar?
      <input className={selectClass} type="datetime-local" required max={ahoraLocal()} value={observadoEn} onChange={(e) => setObservadoEn(e.target.value)} />
    </label>
    {error && <p role="alert" className="flex items-center gap-2 text-sm text-red-700"><AlertCircle className="h-4 w-4" />{error}</p>}
    {mensaje && <p role="status" className="flex items-center gap-2 text-sm text-emerald-800"><CheckCircle2 className="h-4 w-4" />{mensaje}</p>}
    <button className={buttonPrimary} type="submit"><Send className="h-4 w-4" /> Registrar paso</button>
    <p className="text-xs text-muted">Es un dato aportado por una persona, no una medición de viaje ni una identificación del vehículo. Se guarda solo en este navegador.</p>
  </form>;
}
