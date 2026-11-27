// Funciones de presentación temporal de reportes. No infieren frecuencia ni ETA.
import type { Reporte, Sentido, FiltroHorario } from "./types";
import { FILTRO_HORARIO_POR_DEFECTO } from "./types";

function enFranjaHoraria(fecha: string, filtro: FiltroHorario): boolean {
  const hora = new Date(fecha).getHours();
  if (hora >= 6 && hora < 12) return filtro.manana;
  if (hora >= 12 && hora < 18) return filtro.tarde;
  if (hora >= 18) return filtro.noche;
  return filtro.madrugada;
}

export function filtrarReportes(
  reportes: Reporte[],
  sentido?: Sentido,
  filtro: FiltroHorario = FILTRO_HORARIO_POR_DEFECTO
): Reporte[] {
  return reportes
    .filter((r) => (!sentido || r.sentido === sentido) && enFranjaHoraria(r.timestamp, filtro))
    .sort((a, b) => Date.parse(b.timestamp) - Date.parse(a.timestamp));
}

export function minutosDesdeUltimoReporte(
  reportes: Reporte[], parada: string, sentido: Sentido, ahora = Date.now()
): number | null {
  const ultimo = filtrarReportes(reportes, sentido).find(
    (r) => r.parada.trim().toLocaleLowerCase() === parada.trim().toLocaleLowerCase()
  );
  if (!ultimo) return null;
  const timestamp = Date.parse(ultimo.timestamp);
  if (!Number.isFinite(timestamp) || timestamp > ahora) return null;
  return Math.floor((ahora - timestamp) / 60_000);
}

export function estimarLlegada(
  reportes: Reporte[], parada: string, sentido: Sentido, ahora = Date.now()
) {
  const relevantes = reportes
    .filter((r) => r.parada.trim().toLocaleLowerCase() === parada.trim().toLocaleLowerCase() && r.sentido === sentido)
    .sort((a, b) => Date.parse(b.timestamp) - Date.parse(a.timestamp));
  const ultimo = relevantes[0];
  const transcurrido = ultimo ? minutosDesdeUltimoReporte(reportes, parada, sentido, ahora) : null;
  let descripcion = "No hay reportes en esta parada.";
  if (ultimo && transcurrido !== null) {
    if (ultimo.estado === "Está llegando") descripcion = `Reporte ciudadano «Está llegando» registrado hace ${transcurrido} min.`;
    else if (ultimo.estado === "Estoy arriba") descripcion = `Reporte ciudadano «Estoy arriba» registrado hace ${transcurrido} min.`;
    else descripcion = `Reporte ciudadano «Recién pasó» registrado hace ${transcurrido} min.`;
  }
  return {
    minutosDesdeUltimo: transcurrido,
    intervalo: null,
    n: relevantes.length,
    mae: null,
    promedioFrecuencia: null,
    estimado: `${descripcion} No hay datos suficientes para estimar una llegada.`,
    confianza: "ninguna" as const,
  };
}
