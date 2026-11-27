import type { ObservacionPaso, Sentido } from "./types";
import type { Parada } from "./types";

export const VENTANA_DUPLICADO_SEGUNDOS = 120;
const KEY = "colectivo-221-observaciones-paso";

export type EntradaObservacionPaso = { paradaId: string; sentido: Sentido; observadoEn: string };

export function validarEntradaPaso(entrada: EntradaObservacionPaso, registradoEn: string, catalogo: Parada[]): string | null {
  const parada = catalogo.find((p) => p.id === entrada.paradaId);
  const observado = Date.parse(entrada.observadoEn);
  const registrado = Date.parse(registradoEn);
  if (!parada) return "Seleccioná una parada del catálogo.";
  if (parada.sentido !== entrada.sentido) return "La parada no corresponde al sentido elegido.";
  if (!Number.isFinite(observado) || !Number.isFinite(registrado)) return "La fecha de observación no es válida.";
  if (observado > registrado) return "La hora observada no puede ser futura.";
  if (registrado - observado > 24 * 60 * 60 * 1000) return "Solo se admiten observaciones de las últimas 24 horas.";
  return null;
}

function leer(): ObservacionPaso[] {
  if (typeof window === "undefined") return [];
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    return Array.isArray(parsed) ? parsed as ObservacionPaso[] : [];
  } catch { return []; }
}

export function listarObservacionesPaso(): ObservacionPaso[] { return leer(); }

export function registrarObservacionPaso(entrada: EntradaObservacionPaso, catalogo: Parada[]): ObservacionPaso {
  const registradoEn = new Date().toISOString();
  const error = validarEntradaPaso(entrada, registradoEn, catalogo);
  if (error) throw new Error(error);
  const parada = catalogo.find((p) => p.id === entrada.paradaId)!;
  const anteriores = leer();
  const observado = Date.parse(entrada.observadoEn);
  const sospechosa = anteriores.some((o) => o.paradaId === parada.id && o.sentido === entrada.sentido &&
    o.reportanteAnonimoId === obtenerReportanteId() &&
    Math.abs(Date.parse(o.observadoEn) - observado) <= VENTANA_DUPLICADO_SEGUNDOS * 1000);
  const item: ObservacionPaso = {
    id: crypto.randomUUID(), linea: "221", sentido: entrada.sentido, variante: parada.variante,
    paradaId: parada.id, observadoEn: new Date(observado).toISOString(), registradoEn,
    fuente: "ciudadana", tipo: "paso_reportado", calidad: "aportada_por_usuario",
    estadoValidacion: sospechosa ? "sospechosa" : "pendiente", eventoId: null,
    reportanteAnonimoId: obtenerReportanteId(),
    trazabilidad: { paradaValidadaCampo: parada.validadaCampo, almacenamiento: "localStorage" },
  };
  localStorage.setItem(KEY, JSON.stringify([item, ...anteriores].slice(0, 1000)));
  return item;
}

function obtenerReportanteId(): string {
  const key = "colectivo-221-reportante-observaciones";
  let id = localStorage.getItem(key);
  if (!id) { id = crypto.randomUUID(); localStorage.setItem(key, id); }
  return id;
}
