# Motor matemático v1

## Objetivo y estado de los datos

El motor distingue reportes ciudadanos de mediciones de duración de un segmento. Un reporte actual contiene parada (texto libre), sentido, estado, hora de registro e identificador anónimo local. No contiene hora observada por separado, vehículo, parada de origen/destino, variante, fuente verificable ni resultado posterior. Por ello no permite inferir frecuencia de colectivos ni ETA.

Las paradas del catálogo proceden de un PDF de terceros y están marcadas como no validadas en campo. No hay horarios cargados ni observaciones históricas de segmentos. Las ubicaciones/órdenes del catálogo no se interpretan como mediciones de distancia.

## Flujo y arquitectura

`ReporteForm` → `services/reportes` → `domain/store` (localStorage) → `domain/calculos` para filtrar y expresar reportes. La hora se llama `timestamp` y es hora de registro. El tablero agrupa por parada y sentido. El nuevo `domain/motor` es puro y determinista; `services/motor` lo expone para la capa de aplicación, recibiendo observaciones trazables. La UI no implementa fórmulas.

La entidad `ObservacionSegmento` contiene ID, fuente, sentido, variante, parada origen/destino, hora observada, hora registrada, duración en segundos, calidad y campo opcional para resultado observado. No se persiste ni se genera sintéticamente en producción todavía: no existe una fuente ni captura adecuada.

## Métodos y ecuaciones

Para observaciones válidas del mismo segmento, sentido y variante, el centro es la mediana `m = median(t₁,…,tₙ)`. La mediana resiste valores extremos y es más interpretable con muestras pequeñas que la media. Se requieren al menos 3 medidas para devolverla; con menos, el estado es `insuficiente`.

Con al menos 5 medidas se expone el intervalo empírico central 80% `[Q₀.₁, Q₀.₉]`, cuantiles tipo 7 con interpolación lineal `h=(n−1)p`. Es un intervalo predictivo empírico exploratorio para una duración individual, no un intervalo de confianza de la mediana. La baja muestra y ausencia de validación impiden llamarlo confiable. No se aplica decaimiento temporal ni ponderación artificial en v1.

La validación rechaza fechas inválidas/futuras, cronología incoherente, identificadores incompletos, origen igual a destino, duraciones fuera de `(0, 6 h]`, resultados observados no positivos y observaciones cuya hora observada tenga más de 30 días. Detecta IDs repetidos en una misma entrada. El límite de 6 horas y la ventana de 30 días son guardas operativas iniciales explícitas, no parámetros calibrados con datos de la línea. La calidad se conserva como metadato; la validación actual no descarta por sí sola registros sin verificar. Para estimaciones reales se debe definir una política de calidad y fuente antes de cargar datos.

Las métricas de evaluación usan pares de predicción y resultado en las mismas unidades: `MAE = Σ|pᵢ−yᵢ|/n`, `RMSE = sqrt(Σ(pᵢ−yᵢ)²/n)`, sesgo `= Σ(pᵢ−yᵢ)/n`. Retornan null si no hay pares completos; son utilidades matemáticas, no resultados de rendimiento del sistema.

## Llegadas y reportes actuales

La aplicación presenta el estado ciudadano más reciente y su antigüedad de registro. No presenta ETA numérico, frecuencia promedio, percentiles de intervalo entre reportes, confianza ni MAE. Reportes sucesivos pueden corresponder al mismo vehículo o a distintos; no existe identidad de vehículo ni un evento de llegada observado. “Estoy arriba” es un reporte de usuario, no una detección de paso verificada.

## Ejemplo sintético

Fixture **sintético**, solo para explicar la fórmula: duraciones `[100, 110, 120, 130, 140] s` producen mediana `120 s`; Q10=104 s y Q90=136 s con el cuantil tipo 7. No describe la línea 221 ni alimenta el producto.

## Calibración y evolución

Guardar predicción, versión/parámetros, instante de predicción y resultado observado posterior, junto con fuente y calidad. Evaluar por ventanas temporales y por segmento/sentido/variante, sin mezclar grupos; comparar MAE/RMSE/sesgo con un conjunto reservado y exigir volumen mínimo antes de cambiar umbrales. Los datos nuevos no recalibran automáticamente el modelo.

Limitaciones: sin alimentación compartida de reportes, hora observada, identificadores verificables de eventos/vehículos, duraciones reales, validación de catálogo ni horarios verificados, no se puede construir ETA puerta a puerta. La estimación de segmento es una base estadística, no una ETA compuesta.
