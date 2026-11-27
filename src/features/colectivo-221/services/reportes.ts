// ============================================================================
// COLECTIVO 221 — SERVICIO DE REPORTES (services)
// Capa de aplicación: orquesta domain/store + domain/calculos para la UI.
// ============================================================================
import type { Reporte, EstadoReporte, Sentido, EstimacionLlegada } from "../domain/types";
import {
  agregarReporte,
  obtenerReportes,
  obtenerReportesPorParadaYSentido,
  obtenerUltimoReporte,
} from "../domain/store";
import {
  estimarLlegada,
  minutosDesdeUltimoReporte,
} from "../domain/calculos";

export function registrarReporte({
  parada,
  sentido,
  estado,
  comentario,
}: {
  parada: string;
  sentido: Sentido;
  estado: EstadoReporte;
  comentario?: string;
}): Reporte {
  return agregarReporte({ parada, sentido, estado, comentario });
}

export function listarReportes(): Reporte[] {
  return obtenerReportes();
}

export function obtenerReporteUltimo(
  parada: string,
  sentido: Sentido
): Reporte | null {
  return obtenerUltimoReporte(parada, sentido);
}

export function obtenerEstadisticaFrecuencia(
  parada: string,
  sentido: Sentido
): { promedio: number | null; totalReportes: number } {
  const reportes = obtenerReportes();
  const total = reportes.filter(
    (r) => r.parada.toLowerCase() === parada.toLowerCase() && r.sentido === sentido
  ).length;
  // El intervalo entre reportes no identifica vehículos ni equivale a frecuencia.
  return { promedio: null, totalReportes: total };
}

export function estimarLlegadaParaParada(
  parada: string,
  sentido: Sentido
): EstimacionLlegada {
  const reportes = obtenerReportes();
  return estimarLlegada(reportes, parada, sentido);
}

export function minutosDesdeUltimo(
  parada: string,
  sentido: Sentido
): number | null {
  const reportes = obtenerReportes();
  return minutosDesdeUltimoReporte(reportes, parada, sentido);
}

export function obtenerResumenParada(parada: string, sentido: Sentido) {
  const reportes = obtenerReportesPorParadaYSentido(parada, sentido);
  return {
    ultimoReporte: reportes[0] ?? null,
    minutosDesdeUltimo: minutosDesdeUltimo(parada, sentido),
    estimacion: estimarLlegadaParaParada(parada, sentido),
  };
}
