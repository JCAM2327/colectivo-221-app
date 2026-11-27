import { estimarDuracionSegmento, type EstimacionSegmento, type ObservacionSegmento } from "../domain/motor";

/** Servicio de aplicación. El llamador debe aportar observaciones trazables; hoy no hay feed de segmentos. */
export function estimarSegmento(
  observaciones: ObservacionSegmento[],
  clave: Pick<ObservacionSegmento, "sentido" | "variante" | "paradaOrigenId" | "paradaDestinoId">,
  ahora?: number
): EstimacionSegmento {
  return estimarDuracionSegmento(observaciones, clave, ahora);
}
