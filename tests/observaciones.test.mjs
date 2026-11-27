import test from "node:test";
import assert from "node:assert/strict";
import { registrarObservacionPaso, validarEntradaPaso, VENTANA_DUPLICADO_SEGUNDOS } from "../src/features/colectivo-221/domain/observaciones.ts";
import { PARADAS_221 } from "../src/features/colectivo-221/domain/data/paradas.ts";

const memoria = new Map();
globalThis.window = {};
globalThis.localStorage = {
  getItem: (k) => memoria.get(k) ?? null,
  setItem: (k, v) => memoria.set(k, v),
  removeItem: (k) => memoria.delete(k),
};
const parada = PARADAS_221[0];
const sentido = parada.sentido;

test("valida catálogo, sentido, fecha y cronología; rechaza incompletos", () => {
  const now = "2026-11-27T12:00:00.000Z";
  assert.equal(validarEntradaPaso({ paradaId: parada.id, sentido, observadoEn: "2026-11-27T11:59:00Z" }, now, PARADAS_221), null);
  assert.match(validarEntradaPaso({ paradaId: "inventada", sentido, observadoEn: now }, now, PARADAS_221), /catálogo/);
  assert.match(validarEntradaPaso({ paradaId: parada.id, sentido: sentido === "Mar del Plata → Santa Clara" ? "Santa Clara → Mar del Plata" : "Mar del Plata → Santa Clara", observadoEn: now }, now, PARADAS_221), /sentido/);
  assert.match(validarEntradaPaso({ paradaId: parada.id, sentido, observadoEn: "fecha" }, now, PARADAS_221), /fecha/);
  assert.match(validarEntradaPaso({ paradaId: parada.id, sentido, observadoEn: "2026-11-27T12:01:00Z" }, now, PARADAS_221), /futura/);
  assert.match(validarEntradaPaso({ paradaId: parada.id, sentido, observadoEn: "2026-11-25T12:00:00Z" }, now, PARADAS_221), /24 horas/);
  assert.ok(VENTANA_DUPLICADO_SEGUNDOS > 0);
});

test("persiste una observación pendiente con trazabilidad y marca un duplicado sospechoso", () => {
  memoria.clear();
  const first = registrarObservacionPaso({ paradaId: parada.id, sentido, observadoEn: new Date().toISOString() }, PARADAS_221);
  const second = registrarObservacionPaso({ paradaId: parada.id, sentido, observadoEn: first.observadoEn }, PARADAS_221);
  assert.equal(first.estadoValidacion, "pendiente");
  assert.equal(first.eventoId, null);
  assert.equal(first.trazabilidad.paradaValidadaCampo, false);
  assert.equal(second.estadoValidacion, "sospechosa");
  assert.equal(JSON.parse(memoria.get("colectivo-221-observaciones-paso")).length, 2);
});

