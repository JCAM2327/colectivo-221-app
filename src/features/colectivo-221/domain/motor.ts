/** Dominio matemático puro para duraciones observadas entre paradas consecutivas. */

export type SentidoMotor = "Mar del Plata → Santa Clara" | "Santa Clara → Mar del Plata";
export interface ObservacionSegmento {
  id: string;
  fuente: string;
  sentido: SentidoMotor;
  variante: string;
  paradaOrigenId: string;
  paradaDestinoId: string;
  observadoEn: string;
  registradoEn: string;
  duracionSegundos: number;
  calidad: "sin_verificar" | "verificada";
  resultadoObservadoSegundos?: number;
}
export interface ValidacionObservaciones {
  validas: ObservacionSegmento[];
  rechazadas: { id: string; motivo: string }[];
  duplicadas: string[];
}

const MAX_DURACION_SEGUNDOS = 6 * 60 * 60;
const MAX_ANTIGUEDAD_DIAS = 30;

export function validarObservaciones(
  observaciones: ObservacionSegmento[], ahora = Date.now(), antiguedadMaximaDias = MAX_ANTIGUEDAD_DIAS
): ValidacionObservaciones {
  const validas: ObservacionSegmento[] = [];
  const rechazadas: ValidacionObservaciones["rechazadas"] = [];
  const duplicadas: string[] = [];
  const ids = new Set<string>();
  for (const o of observaciones) {
    if (ids.has(o.id)) { duplicadas.push(o.id); continue; }
    ids.add(o.id);
    const observado = Date.parse(o.observadoEn);
    const registrado = Date.parse(o.registradoEn);
    let motivo = "";
    if (!o.id.trim() || !o.fuente.trim() || !o.variante.trim() || !o.paradaOrigenId.trim() || !o.paradaDestinoId.trim()) motivo = "faltan identificadores o fuente";
    else if (o.paradaOrigenId === o.paradaDestinoId) motivo = "origen y destino deben ser distintos";
    else if (!Number.isFinite(observado) || !Number.isFinite(registrado)) motivo = "fecha inválida";
    else if (observado > registrado || registrado > ahora) motivo = "fecha futura o cronología inválida";
    else if (!Number.isFinite(o.duracionSegundos) || o.duracionSegundos <= 0 || o.duracionSegundos > MAX_DURACION_SEGUNDOS) motivo = "duración fuera de rango (0, 6 h]";
    else if (registrado - observado > antiguedadMaximaDias * 86_400_000) motivo = "observación demasiado antigua";
    else if (o.resultadoObservadoSegundos !== undefined && (!Number.isFinite(o.resultadoObservadoSegundos) || o.resultadoObservadoSegundos <= 0)) motivo = "resultado observado inválido";
    if (motivo) rechazadas.push({ id: o.id, motivo });
    else validas.push(o);
  }
  return { validas, rechazadas, duplicadas };
}

export function mediana(valores: number[]): number | null {
  if (!valores.length || valores.some((x) => !Number.isFinite(x))) return null;
  const x = [...valores].sort((a, b) => a - b);
  const m = Math.floor(x.length / 2);
  return x.length % 2 ? x[m] : (x[m - 1] + x[m]) / 2;
}

/** Cuantil empírico tipo 7, común en software estadístico; interpolado. */
export function cuantil(valores: number[], p: number): number | null {
  if (!valores.length || valores.some((x) => !Number.isFinite(x)) || p < 0 || p > 1) return null;
  const x = [...valores].sort((a, b) => a - b);
  const h = (x.length - 1) * p;
  const i = Math.floor(h);
  return x[i] + (x[Math.ceil(h)] - x[i]) * (h - i);
}

export interface EstimacionSegmento {
  estado: "estimable" | "insuficiente";
  sentido: SentidoMotor;
  variante: string;
  paradaOrigenId: string;
  paradaDestinoId: string;
  medianaSegundos: number | null;
  intervaloPrediccion80Segundos: { inferior: number; superior: number } | null;
  cantidad: number;
  antiguedadMaximaDias: number;
  metodo: "mediana";
  confianza: "ninguna" | "exploratoria";
  motivo: string | null;
}

export function estimarDuracionSegmento(
  observaciones: ObservacionSegmento[], clave: Pick<ObservacionSegmento, "sentido" | "variante" | "paradaOrigenId" | "paradaDestinoId">,
  ahora = Date.now()
): EstimacionSegmento {
  const validacion = validarObservaciones(observaciones, ahora);
  const grupo = validacion.validas.filter((o) => o.sentido === clave.sentido && o.variante === clave.variante && o.paradaOrigenId === clave.paradaOrigenId && o.paradaDestinoId === clave.paradaDestinoId);
  const duraciones = grupo.map((o) => o.duracionSegundos);
  const antiguedad = grupo.length ? Math.max(...grupo.map((o) => (ahora - Date.parse(o.observadoEn)) / 86_400_000)) : null;
  const estimable = grupo.length >= 3;
  return {
    ...clave, estado: estimable ? "estimable" : "insuficiente",
    medianaSegundos: estimable ? mediana(duraciones) : null,
    intervaloPrediccion80Segundos: grupo.length >= 5 ? { inferior: cuantil(duraciones, 0.1)!, superior: cuantil(duraciones, 0.9)! } : null,
    cantidad: grupo.length, antiguedadMaximaDias: antiguedad ?? 0, metodo: "mediana",
    confianza: estimable ? "exploratoria" : "ninguna",
    motivo: estimable ? null : "Se requieren al menos 3 observaciones válidas del mismo segmento, sentido y variante.",
  };
}

export interface MetricasError { n: number; mae: number; rmse: number; sesgo: number; }
/** Errores en unidades de entrada; los pares deben corresponder a predicciones evaluables. */
export function calcularMetricasError(predichos: number[], observados: number[]): MetricasError | null {
  if (!predichos.length || predichos.length !== observados.length || [...predichos, ...observados].some((x) => !Number.isFinite(x))) return null;
  const errores = predichos.map((p, i) => p - observados[i]);
  return {
    n: errores.length,
    mae: errores.reduce((s, e) => s + Math.abs(e), 0) / errores.length,
    rmse: Math.sqrt(errores.reduce((s, e) => s + e * e, 0) / errores.length),
    sesgo: errores.reduce((s, e) => s + e, 0) / errores.length,
  };
}
