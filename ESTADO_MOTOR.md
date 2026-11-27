# Estado del motor matemático

## Implementado

- Auditoría del cálculo anterior y separación entre reportes ciudadanos y tiempos de viaje.
- Filtrado por sentido/franja y antigüedad desde el registro sin inferencia de llegada.
- Dominio puro para validación de observaciones segmentadas, detección de IDs duplicados, mediana, cuantiles tipo 7, estimación condicional y MAE/RMSE/sesgo.
- Servicio de aplicación para el motor. Los reportes actuales no se transforman en observaciones de segmento.
- Captura separada de eventos de paso por parada (`ObservacionPaso`), con sentido, variante y parada del catálogo, hora observada y de registro, calidad ciudadana, ID anónimo local y estado pendiente/sospechoso. Persistencia únicamente en localStorage.
- Regla explícita: los eventos no se convierten en duraciones ni alimentan estimaciones mientras no haya asociación verificable del mismo viaje/evento entre paradas consecutivas.
- Pruebas con fixtures sintéticos identificados.

## Probado

Se cubren muestras vacías y pequeñas, consistencia matemática, outlier, cuantiles, timestamps futuros/antiguos, duración inválida, duplicados, segmento/sentido, no mutación y métricas incompletas. Ver resultados de comandos en el informe de esta misión.

## Aún no implementado / datos faltantes

- Captura o importación de tiempos observados entre paradas y su persistencia común.
- Backend compartido: la captura actual no agrega observaciones de distintos navegadores.
- Identidad verificable de eventos/vehículos para distinguir viajes.
- Hora observada separada de hora de carga en reportes ciudadanos.
- Validación de fuentes y reglas operativas de calidad.
- Ensamble de duración de segmentos para ETA; falta además posición/evento actual del colectivo.
- Evaluación sobre resultados reales, calibración temporal y reporte de desempeño.

## Limitaciones y siguiente etapa

No se afirma precisión ni confiabilidad real. La confianza es exploratoria y los umbrales iniciales son guardas operativas documentadas en `OBSERVACIONES_DATOS.md`. Próxima misión: validar paradas en campo, decidir moderación y desplegar almacenamiento compartido con controles de abuso y privacidad. Luego reunir una muestra real antes de habilitar duraciones, ETA o recalibración.
