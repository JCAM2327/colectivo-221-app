# Observaciones de paso: esquema y operación

## Propósito y flujo

La captura de paso registra que una persona dice haber visto pasar la línea en una parada. El flujo es formulario → validación contra `PARADAS_221` → persistencia local como `ObservacionPaso`. Permanece separado de `Reporte` y de `ObservacionSegmento`. No crea ETA ni duración.

## Esquema

`ObservacionPaso` contiene: `id` UUID local; `linea` fija en `221`; `sentido`; `variante` y `paradaId` derivados del registro elegido en el catálogo; `observadoEn` (hora indicada por la persona); `registradoEn` (hora de envío); `fuente=ciudadana`; `tipo=paso_reportado`; `calidad=aportada_por_usuario`; `estadoValidacion` (`pendiente` o `sospechosa`); `eventoId=null`; `reportanteAnonimoId` aleatorio del navegador; y `trazabilidad` con estado de validación de parada al capturar y almacenamiento local.

No hay identificador confiable de vehículo ni de viaje. El UUID y el identificador anónimo identifican el registro y el navegador, respectivamente; no identifican colectivos ni personas. No se recolecta ubicación. El campo `validadaCampo` del catálogo es actualmente falso y queda registrado para no presentar la parada como verificada en campo.

## Validación y calidad

- Solo se admite una parada existente y cuyo sentido coincida.
- Fecha parseable, no futura y con máximo 24 horas entre observación y envío. 24 h es una regla operativa inicial para limitar recuerdos imprecisos, no un umbral estadístico; debe revisarse con datos de uso.
- El formulario requiere parada, sentido y hora, por eso no produce filas incompletas. Una edición/importación debe rechazar faltantes.
- `pendiente`: captura ciudadana sin verificación independiente.
- `sospechosa`: misma parada, sentido, hora observada y mismo ID anónimo en `localStorage` dentro de 120 s. La ventana es configurable (`VENTANA_DUPLICADO_SEGUNDOS`), sirve como señal de revisión, no como descarte ni prueba de duplicación.
- `descartada` y `validada` son estados de moderación futura; no se asignan automáticamente en esta etapa.
- La hora aportada no es hora verificada. Reportes de paso no identifican inequívocamente un colectivo.

## Persistencia y límites

El prototipo guarda hasta 1000 eventos en `localStorage`, solo en ese navegador. No hay agregación entre usuarios; los datos se pueden perder al limpiar almacenamiento, no se respaldan ni sincronizan y el ID anónimo se puede reiniciar. Esto no es una fuente compartida para el motor.

La evolución recomendada es una API propia sobre PostgreSQL (o servicio administrado equivalente) con validación del servidor, esquema/migraciones, controles anti abuso y política de retención. Debe definir consentimiento/privacidad, permisos de moderación, exportación y auditoría antes de recopilar datos compartidos. No hace falta añadir autenticación de identidad para aceptar eventos anónimos, pero sí limitar abuso y proteger operaciones de moderación. Esta misión no despliega backend ni costos asociados.

## Integración matemática

No existe conversión automática de `ObservacionPaso` a `ObservacionSegmento`: `eventoId` permanece nulo y no se sabe si dos observaciones corresponden al mismo colectivo/viaje. Para generar una medición se requeriría una asociación verificable del mismo evento a dos paradas consecutivas de la misma variante y sentido, horas observadas confiables, cronología estricta, duración positiva validada y trazabilidad de ambas fuentes. La regla operativa de duración y revisión debe definirse antes de habilitar esa conversión. Después se aplican las validaciones ya implementadas por el motor (IDs, timestamps, duración y antigüedad). La app no calcula ETA de línea.

## Pruebas y siguientes pasos

`tests/observaciones.test.mjs` usa entradas y almacenamiento simulados/sintéticos; no representa viajes reales. Siguiente etapa: validar paradas en campo, acordar moderación y evidencia, desplegar persistencia compartida segura, y reunir muestra real antes de asociar eventos o estimar segmentos.
