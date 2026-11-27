import test from "node:test";
import assert from "node:assert/strict";
import { calcularMetricasError, cuantil, estimarDuracionSegmento, mediana, validarObservaciones } from "../src/features/colectivo-221/domain/motor.ts";

const ahora = Date.parse("2026-11-27T12:00:00Z");
const clave = { sentido: "Mar del Plata → Santa Clara", variante: "MCo", paradaOrigenId: "A", paradaDestinoId: "B" };
// Fixture sintético: no representa mediciones ni horarios reales de la línea.
function fixture(segundos = [100, 110, 120, 130, 140]) {
  return segundos.map((duracionSegundos, i) => ({
    ...clave, id: `sintetico-${i}`, fuente: "fixture sintético", duracionSegundos,
    observadoEn: new Date(ahora - i * 60_000).toISOString(), registradoEn: new Date(ahora - i * 60_000).toISOString(), calidad: "verificada",
  }));
}

test("mediana y cuantil tipo 7 calculan valores esperados y no mutan entrada", () => {
  const values = [9, 1, 5, 3];
  assert.equal(mediana(values), 4);
  assert.equal(cuantil([0, 10], 0.25), 2.5);
  assert.deepEqual(values, [9, 1, 5, 3]);
  assert.equal(mediana([]), null);
});

test("motor no estima con cero, una o dos observaciones", () => {
  for (const n of [0, 1, 2]) {
    const result = estimarDuracionSegmento(fixture().slice(0, n), clave, ahora);
    assert.equal(result.estado, "insuficiente");
    assert.equal(result.medianaSegundos, null);
  }
});

test("usa mediana robusta y solo expone intervalo predictivo con cinco datos", () => {
  const result = estimarDuracionSegmento(fixture([100, 110, 120, 130, 10_000]), clave, ahora);
  assert.equal(result.estado, "estimable");
  assert.equal(result.medianaSegundos, 120);
  assert.equal(result.intervaloPrediccion80Segundos.inferior, 104);
  assert.ok(Math.abs(result.intervaloPrediccion80Segundos.superior - 6_052) < 1e-9);
  assert.equal(result.confianza, "exploratoria");
});

test("rechaza fechas futuras, duraciones inválidas y antigüedad; detecta ID duplicado", () => {
  const rows = fixture().slice(0, 3);
  rows[0].duracionSegundos = -1;
  rows[1].observadoEn = new Date(ahora + 60_000).toISOString();
  rows[2].observadoEn = "2020-01-01T00:00:00Z";
  const result = validarObservaciones([...rows, rows[0]], ahora);
  assert.equal(result.rechazadas.length, 3);
  assert.deepEqual(result.duplicadas, [rows[0].id]);
});

test("filtra por segmento, sentido y variante; extremos y datos faltantes no contaminan", () => {
  const rows = fixture().concat({ ...fixture([60])[0], id: "otro", paradaDestinoId: "C" });
  assert.equal(estimarDuracionSegmento(rows, clave, ahora).cantidad, 5);
  assert.equal(estimarDuracionSegmento(fixture().slice(0, 3).map((o) => ({ ...o, sentido: "Santa Clara → Mar del Plata" })), clave, ahora).cantidad, 0);
  assert.equal(estimarDuracionSegmento(fixture().slice(0, 3).map((o) => ({ ...o, duracionSegundos: Infinity })), clave, ahora).cantidad, 0);
});

test("métricas de evaluación son reproducibles y requieren pares completos", () => {
  assert.deepEqual(calcularMetricasError([3, 5], [1, 5]), { n: 2, mae: 1, rmse: Math.sqrt(2), sesgo: 1 });
  assert.equal(calcularMetricasError([], []), null);
  assert.equal(calcularMetricasError([1], [1, 2]), null);
});
