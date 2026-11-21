# Evaluación técnica y estratégica — Línea 221 (Mar del Plata – Mar Chiquita)

**Autor del análisis:** equipo multidisciplinario (arquitectura SW, datos, ML, ITS, UX/UI, consultoría)
**Fecha:** 20 de noviembre de 2026
**Estado:** Informe de evaluación (no es código de producción)
**Repositorio de referencia:** `JCAM2327/colectivo-221-app` (main)
**Módulo Next.js:** `src/app/colectivo-221/` del sitio portfolio personal

---

## 0. Resumen ejecutivo

**¿Tiene sentido el proyecto?** Sí, pero con expectativas muy acotadas. Tiene sentido como **prototipo de aprendizaje, aporte cívico y posible módulo futuro para Bondi MDP**. No tiene sentido como negocio, como reemplazo de Bondi MDP, ni como fuente de "tiempo real garantizado" mientras no exista GPS oficial en los colectivos ni masa crítica de usuarios reportando.

**El hallazgo más importante:** ya tienes un MVP funcional (Streamlit + Next.js/localStorage) basado en reportes ciudadanos y promedios históricos. El mayor riesgo no es tecnológico, es de **adopción y de datos**: sin reportes constantes, el tablero queda vacío; sin GPS oficial, no puedes distinguir una ubicación observada de una estimación.

**Fuentes consultadas y verificables** (citadas a lo largo del documento):
- [1] CMU HCII — Proyecto Tiramisu (2013): https://hcii.cmu.edu/project/tiramisu
- [2] CMU News — Lanzamiento de Tiramisu, 27 jul 2011: https://www.cmu.edu/news/stories/archives/2011/july/july27_patiphoneapp.html
- [3] Bondi MDP — llms.txt (documentación oficial para IA): https://bondimdp.com.ar/llms.txt
- [4] Bondi MDP — Acerca de: https://bondimdp.com.ar/acerca
- [5] Repositorio `colectivo-221-app` (app.py, README.md, git log)
- [6] Módulo Next.js portfolio (README de `src/app/colectivo-221`)

**Clave de lectura:** cada afirmación está etiquetada como **HECHO** (verificado con fuente), **HIPÓTESIS** (no confirmada) o **RECOMENDACIÓN** (opinión del equipo de especialistas).

## I. Estado actual del trabajo (hechos del repositorio)

Antes de evaluar la propuesta, conviene partir de lo que ya existe y está confirmado por lectura de código:

### Repositorio `colectivo-221-app` (Streamlit) — [5]
- `app.py`: formulario de reporte ciudadano con campos `parada` (texto libre), `sentido` (Mar del Plata → Santa Clara / Santa Clara → Mar del Plata), `estado` ("Recién pasó", "Está llegando", "Estoy arriba") y hora del sistema.
- `README.md`: declara explícitamente que **no hay backend, ni base de datos, ni GPS de colectivos**; que no se inventan paradas ni horarios oficiales; que el usuario escribe el nombre de la parada; y que el mecanismo de estimación es "último reporte conocido + promedio de minutos entre reportes consecutivos del mismo sentido (filtrando valores atípicos > 3 horas)".
- Privacidad declarada: no se recogen nombres, teléfonos, correos ni ubicación precisa; ID de usuario anónimo opcional.
- Git: 3 commits en `main` (Initial commit → Add Streamlit app for citizen reporting → Add Streamlit to requirements).

### Módulo Next.js (portfolio personal) — [6]
- Ruta `/colectivo-221`, stack Next.js + TypeScript + Tailwind CSS.
- Persistencia en `localStorage` (no comparte entre dispositivos ni navegadores).
- Componentes: `ReporteForm`, `TableroLlegadas`, `ParadaCard`; lib: `tipos.ts`, `store.ts`, `calculos.ts`.
- Misma lógica de estimación que el MVP Streamlit.
- Limitaciones conocidas documentadas: sin backend, sin datos oficiales, sin paradas precargadas, estimación referencial.

**Conclusión de esta sección:** ya tienes dos prototipos coherentes entre sí y con la filosofía de "no inventar datos". El salto de calidad no está en escribir más código, sino en (1) validar el catálogo de paradas, (2) conseguir usuarios que reporten, y (3) separar el motor de predicción de la interfaz para que sea integrables.

---

## A. Viabilidad

### A.1. ¿Es técnicamente viable sin GPS en los colectivos?

**Sí, parcialmente. Es viable construir un sistema de *información referencial* (no de tiempo real garantizado).** [RECOMENDACIÓN]

Lo que puedes construir sin GPS oficial:
1. **Consulta de horarios programados** (si consigues un horario válido).
2. **Último reporte conocido por parada y sentido** (crowdsourcing ligero).
3. **Tiempo estimado de llegada** basado en promedio histórico de tramos entre paradas.
4. **Nivel de confianza** derivado de la antigüedad del último reporte y la cantidad de observaciones.

Lo que **no** puedes hacer sin GPS oficial ni sin masivo reporte ciudadano:
- Saber dónde está el colectivo *entre* dos paradas.
- Garantizar que un "está llegando" de las 10:00 siga siendo cierto a las 10:05.
- Ofrecer tiempos de llegada precisos en horarios con poca demanda.

### A.2. Limitaciones principales

| Limitación | Explicación | Origen |
|------------|-------------|--------|
| **Cobertura esporádica** | La línea 221 es interurbana y de frecuencia relativamente baja. Si en una franja horaria no hay reportes, no hay estimación. | RECOMENDACIÓN |
| **Sesgo del reportero** | Solo reporta quien tiene la app instalada, batería, datos móviles y motivación. No representa a todos los pasajeros. | RECOMENDACIÓN |
| **Latencia del reporte** | Un usuario reporta "está llegando" cuando ve el colectivo; hay un delay entre el hecho y el registro. | RECOMENDACIÓN |
| **Sin señal entre paradas** | En tramos rurales (ruta 2, acceso a Santa Clara, etc.) puede no haber conectividad para reportar en el momento exacto. | HIPÓTESIS |
| **Estacionalidad** | Mar del Plata y Mar Chiquita tienen demanda muy distinta en enero vs. julio. Un promedio anual puede ser inútil en temporada. | RECOMENDACIÓN |

### A.3. ¿Resultados útiles con solo horarios y reportes ciudadanos?

**Sí, pero solo si hay densidad mínima de reportes.** La experiencia documentada de Tiramisu respalda esto con matices:

> En una prueba de campo en el corredor Oakland de Pittsburgh, el equipo de RERC-APT encontró que "incluso un número pequeño de usuarios a lo largo de una ruta puede proporcionar información útil y en tiempo real sobre los autobuses". [2]

Sin embargo, eso ocurrió en un contexto urbano con tráfico constante. En la 221 (interurbana, distancias largas, baja frecuencia), el umbral de "número pequeño útil" es mucho más alto. **HIPÓTESIS:** se necesitarían al menos varios reportes por día por sentido y franja horaria para que el promedio tenga significado estadístico.

**Veredicto de viabilidad:** técnicamente posible; prácticamente útil solo si logras que un grupo reducido pero constante de usuarios reporte. Sin eso, el sistema devuelve "sin datos recientes" la mayor parte del tiempo, lo cual es honesto pero poco atractivo.

---

## B. Análisis de Tiramisu (Carnegie Mellon University)

### B.1. Qué es Tiramisu — HECHOS verificados [1][2]

- Es una app móvil desarrollada en el HCII y el RERC-APT de CMU, con apoyo de Traffic21, IBM, Google, NSF y SINAIS.
- **Objetivo original:** reportar problemas y averías del servicio. Tras trabajo de campo (viajar y hablar con usuarios), descubrieron que la mayor preocupación era la **incertidumbre** sobre cuándo llega el bus. Pivotaron a generar información de llegada en tiempo real. [1]
- **Mecanismo principal:** los usuarios comparten **traces de ubicación (GPS) mientras viajan** en el bus/tren, generando su propia información de llegada en tiempo real. En Pittsburgh acumularon más de 100.000 traces de ubicación. [1]
- **Predicción de llegada:** los tiempos de llegada se basan "en datos históricos de la ruta o en reportes en tiempo real de los pasajeros". [2] — Esto es clave: **distinguen explícitamente fuente histórica vs. fuente tiempo real**, alineado con tu requisito de no presentar estimado como GPS real.
- **Ocupación:** al subir, el usuario indica el nivel de "lleno" (fullness) del bus, útil para personas en silla de ruedas y para cualquier pasajero. [2]
- **Próxima parada:** el usuario a bordo puede consultar cuál es la siguiente parada. [2]
- **Reportes:** problemas, experiencias positivas y sugerencias. [2]
- **Accesibilidad:** compatible con lector de pantalla (iPhone); información de ocupación ayuda a usuarios con discapacidad. [2]
- **Escalabilidad:** la arquitectura de software está diseñada para desplegarse en otros sistemas de transporte, no solo Pittsburgh. [2]

### B.2. Funcionalidades documentadas vs. interpretaciones

| Funcionalidad | ¿Está documentada en Tiramisu? | Valor para Mar del Plata / Chiquita |
|---------------|-------------------------------|-------------------------------------|
| GPS voluntario de pasajeros (trace de ubicación mientras viaja) | **Sí** [1][2] | ALTO, pero requiere consentimiento, batería y masa crítica. |
| Diferencia horarios históricos vs. reporte tiempo real | **Sí** [2] | CRÍTICA. Es tu requisito central de honestidad de datos. |
| Nivel de ocupación ("fullness") | **Sí** [2] | MEDIO. Útil en interurbano (espacio equipaje/bicicleta) y accesibilidad. |
| Identificación de próxima parada | **Sí** [2] | MEDIO-BAJO. La 221 tiene pocas paradas y señalética limitada. |
| Reportes de problemas / sugerencias | **Sí** [2] | MEDIO. Bajo costo de implementación. |
| Rider-to-rider / rider-to-transit dialog | Versión nueva mencionada [1] | BAJO. Complejidad alta, valor dudoso para MVP. |
| Reportes de repartidores de PedidosYa u otras apps de terceros | **NO**. No aparece en ninguna fuente. | HIPÓTESIS propia, sin respaldo en Tiramisu. |

### B.3. Lecciones de Tiramisu para tu proyecto

1. **Partir del problema del usuario (incertidumbre), no de la tecnología.** Tiramisu empezó queriendo reportar averías y terminó en predicción de llegada porque eso era lo que realmente valoraban los pasajeros. [1]
2. **Un puñado de usuarios por ruta ya aporta valor**, pero en sistemas urbanos densos. En tu caso interurbano necesitarás definir ese umbral empíricamente. [2]
3. **Separar estrictamente fuente histórica de fuente observada.** Esto evita presentar una estimación como un GPS real — principio que ya está en tu propuesta y que Tiramisu valida. [2]
4. **Diseño universal/accesible beneficia a todos.** La información de ocupación ayuda a usuarios con discapacidad y a todo el mundo. [2]

---

## C. Estrategia de datos

### C.1. Cómo construir el primer conjunto de datos (sin inventar)

**Paso 1 — Catálogo de paradas (validado).** No uses solo la imagen del horario. Recopila paradas reales con nombre, sentido, latitud/longitud. Puedes validarlas con OpenStreetMap y, idealmente, una salida de campo tuya tomando coordenadas. Marca cada parada como `validada_campo` o `pendiente_validación`. [RECOMENDACIÓN]

**Paso 2 — Horarios de referencia, etiquetados como no oficiales.** La imagen de enero/febrero 2026 es un dato histórico. Cárgala en una tabla separada con columna `fuente = 'referencia_ene_feb_2026'`, `estado = 'no_confirmado'`, `vigencia = 'desconocida'`. Nunca la mezcles con tablas de "horario oficial". [RECOMENDACIÓN]

**Paso 3 — Esquema de reportes ciudadanos (MVP).**
```
reporte_id, timestamp_servidor (ISO 8601), parada_id, sentido,
estado (recién_pasado | esta_llegando | estoy_arriba),
dispositivo_id_anonimo (hash), version_app, latitud_parada, longitud_parada
```
No guardar nombre, teléfono, email ni coordenadas precisas del usuario. [RECOMENDACIÓN + privacidad]

**Paso 4 — Observaciones de campo del autor.** Tú puedes viajar en la 221 y registrar hora real de paso por paradas. Esto crea "ground truth" para validar tus estimaciones. [RECOMENDACIÓN]

### C.2. Validación de horarios

- Cruza la imagen del horario con reportes de al menos 2-3 usuarios independientes para la misma parada y sentido. Si coinciden dentro de un margen razonable (ej. ±15 min), sube la confianza de ese horario de referencia. [RECOMENDACIÓN]
- Si un horario de referencia y un reporte ciudadano difieren más de 30-45 min, marca el horario como `sospechoso` y no lo uses para estimaciones hasta confirmar. [RECOMENDACIÓN]

### C.3. Manejo de datos incompletos, contradictorios o antiguos

- **Incompletos:** si no hay reporte reciente en una parada, mostrar "Sin datos recientes" en lugar de inventar. [HECHO — ya está en tu README]
- **Contradictorios:** dos reportes "está llegando" en la misma parada y sentido separados por 10 minutos sin que haya pasado un colectivo intermedio es ruido. Descartar o marcar para revisión. [RECOMENDACIÓN]
- **Antiguos:** establecer TTL (time-to-live). Un reporte de hace más de 60-90 minutos deja de ser útil para estimación de llegada. Usar solo para promedio histórico, no para "próximo servicio". [RECOMENDACIÓN]

---

## D. Matemática y modelos predictivos

### D.1. Empezar con estadística descriptiva, no con ML

Tu prototipo ya usa una heurística válida: promedio de minutos entre reportes consecutivos del mismo sentido, filtrando outliers > 3 horas. [5][6] Eso es un buen punto de partida. El equipo recomienda formalizarlo así antes de pensar en Machine Learning:

**Modelo base (regla heurística):**
```
estimado_llegada(parada_destino) = t_último_reporte(origen) + promedio_minutos_tramo(origen → destino, sentido, franja_horaria)
```

**Nivel de confianza (heurístico):**
```
confianza = f( antigüedad_último_reporte, cantidad_reportes_ventana, desviación_estándar_historial )
```
- Alta: último reporte hace <10 min, ≥5 reportes en la semana, baja desviación estándar.
- Media: reporte entre 10-30 min, 2-4 reportes, desviación moderada.
- Baja: >30 min, 1 reporte o alta desviación.
- Ninguno: sin datos.

**Intervalo de confianza simple:** percentiles p25/p50/p75 del tiempo histórico de viaje del tramo. Mostrar "llegada estimada entre X y Y minutos" en lugar de un punto único. [RECOMENDACIÓN]

### D.2. ¿Cuándo tendría sentido Machine Learning?

**No en el MVP.** Con pocos reportes (decenas o centenares), cualquier modelo de ML (regresión, Random Forest, etc.) sobreajusta y da falsos resultados precisos. [RECOMENDACIÓN]

**ML solo cuando se cumplan:**
- Dataset con miles de reportes con `ground truth` (hora real de llegada confirmada).
- Features relevantes: hora del día, día de semana, temporada, clima, tráfico, estado del reporte previo.
- Necesidad de capturar relaciones no lineales que el promedio simple no explique.

Incluso entonces, empezar con modelos simples (regresión lineal, k-vecinos) de scikit-learn antes que redes neuronales o modelos complejos. [RECOMENDACIÓN]

### D.3. Separación de conceptos (obligatoria)

Tu sistema debe distinguir siempre:
1. **Horario programado:** lo que dice el papel/referencia.
2. **Ubicación GPS observada:** señal real de un dispositivo (no la tienes aún).
3. **Ubicación estimada:** interpolación a partir de reporte + promedio. Nunca se etiqueta como GPS.
4. **Tiempo estimado de llegada (ETA):** resultado del modelo con nivel de confianza.
5. **Nivel de confianza:** métrica explícita que acompañe al ETA.

---

## E. Arquitectura

### E.1. Arquitectura modular propuesta

```
+----------------+      HTTP/JSON      +------------------+
|   Frontend     | <==================> |   API (FastAPI)  |
|  Next.js + TS  |                      |  (Python)        |
|  Tailwind CSS  |                      +--------+---------+
|  Leaflet + OSM |                               |
+----------------+                               v
                                      +------------------+
                                      |  Motor de        |
                                      |  Predicción      |
                                      |  (pandas/numpy,  |
                                      |  scikit-learn opcional)
                                      +--------+---------+
                                                 v
                                      +------------------+
                                      |  PostgreSQL      |
                                      |  + PostGIS       |
                                      +------------------+
```

**Capas:**
1. **Frontend (Next.js + TypeScript + Tailwind):** UI, mapa Leaflet sobre OpenStreetMap, formulario de reporte, tablero de llegadas. Consume la API. No contiene lógica de predicción.
2. **API (FastAPI):** endpoints REST, validación de datos (Pydantic), autenticación simple (API key o token anónimo), CORS, documentación OpenAPI automática. Expone el motor de predicción.
3. **Motor de predicción (Python independiente):** librería o servicio que recibe paradas/reportes y devuelve ETA + confianza. Independiente del frontend para poder integrarse en Bondi MDP o en otra app.
4. **Base de datos (PostgreSQL + PostGIS):** paradas (puntos geográficos), reportes con timestamp, horarios de referencia, configuración por ciudad. Inicialmente puede ser SQLite o CSV para MVP local, pero migrar temprano a PostgreSQL/PostGIS si quieres integración futura. [RECOMENDACIÓN]

### E.2. ¿Es buena combinación Next.js + FastAPI + PostgreSQL/PostGIS + Leaflet?

**Sí, es coherente y apropiada para tu perfil.** Razones:
- Usas tecnologías que ya conoces o estás aprendiendo (Python, JS/TS, SQL, Pandas).
- FastAPI es ligero, tipado, genera documentación OpenAPI (útil si algún día Bondi MDP quiere consumirla).
- PostgreSQL/PostGIS permite consultas espaciales ("paradas cercanas", "tramo A→B") sin complejidad extra.
- Leaflet + OpenStreetMap es gratuito, sin clave de API, y coincide con la base cartográfica que usa Bondi MDP. [3]

**Alternativas evaluadas y descartadas (por ahora):**
- Django: demasiado "todo incluido" para un motor de predicción independiente.
- Flask: válido, pero FastAPI da mejor tipado y documentación automática con poco esfuerzo extra.
- Firebase/Supabase: bloqueo de proveedor y menos control sobre el modelo de datos; evitar en esta etapa.
- React Native / Flutter para móvil: posponer; empezar por web móvil responsive (PWA). [RECOMENDACIÓN]

---

## F. Experiencia de usuario (adaptando Bondi MDP)

### F.1. Filosofía visual y funcional a seguir

Bondi MDP se describe como: "más rápido y preciso", datos de la Municipalidad, **dark mode**, liviano, sin recargas innecesarias, PWA y app Android, recorrido interactivo sobre OpenStreetMap. [3][4] No es oficial, es una alternativa comunitaria. Tu proyecto debe seguir esa estética: oscuro, veloz, mapa central, sin fricción.

### F.2. Primera versión (MVP) — funcionalidades presentes

1. **Mapa central** con el recorrido de la línea 221 y paradas marcadas (Leaflet + OSM).
2. **Lista de paradas** con selección de sentido (MdP → Santa Clara / Santa Clara → MdP).
3. **Consulta de próximo servicio:** mostrar el último reporte conocido + "hace X minutos" + ETA estimado con nivel de confianza.
4. **Ubicación del usuario:** permiso voluntario, solo para centrar el mapa en su ubicación actual (no rastrear, no guardar coordenadas precisas del usuario).
5. **Etiqueta clara de fuente y confiabilidad:** ejemplo: "Fuente: reporte ciudadano • estimado, no GPS oficial • confianza: media".
6. **Formulario de reporte ciudadano:** parada, sentido, estado ("Recién pasó", "Está llegando", "Estoy arriba").

### F.3. Funcionalidades que deben esperar

- Favoritos, planificador de viajes origen-destino, notificaciones push.
- Reportes ciudadanos masivos con gamificación.
- GPS colaborativo continuo (trace mientras viajas).
- Ocupación de unidades (fullness).
- Accesibilidad avanzada (lector de pantalla profundo) — aunque cuidar el contraste dark mode desde el inicio ayuda.
- Integración con Bondi MDP como módulo oficial.

**Principio UX:** mejor una app que dice "no tengo datos" que una que da una hora inventada. [RECOMENDACIÓN]

---

## G. Crowdsourcing y privacidad

### G.1. GPS voluntario de pasajeros

Implementar como **opt-in explícito**:
- Pantalla de bienvenida que explique qué se comparte, para qué y que se puede desactivar.
- No rastreo continuo en segundo plano. Capturar "puntos de paso": al subir al colectivo, al bajar, o al pulsar "estoy en el colectivo".
- Granularidad baja: enviar coordenadas de la parada, no una traza precisa segundo a segundo del usuario. [RECOMENDACIÓN]

### G.2. Evitar reportes falsos, duplicados o antiguos

- **Timestamp del servidor:** el servidor registra la hora de recepción; no confiar exclusivamente en la hora del cliente. [RECOMENDACIÓN]
- **Rate limiting por `dispositivo_id_anonimo`:** máximo 1 reporte por parada y sentido cada N minutos (ej. 10 min). [RECOMENDACIÓN]
- **Validación cruzada temporal:** un reporte "está llegando" en parada P debe ser seguido, después del tiempo mínimo de tramo, por un reporte en la parada siguiente P+1. Si no, baja su peso. [RECOMENDACIÓN]
- **Reputación simple:** reportes que coinciden con otros usuarios independientes pesan más en el promedio. [RECOMENDACIÓN]

### G.3. Protección de privacidad

- **Ley 25.326 de Protección de Datos Personales (Argentina):** minimización, consentimiento informado, derecho al borrado. [RECOMENDACIÓN]
- No recoger nombres, teléfonos, emails, IMEI ni coordenadas precisas del dispositivo del usuario. Solo `dispositivo_id_anonimo` (hash) y coordenadas de la parada reportada. [HECHO — ya está en tu README]
- Permitir borrado de los propios reportes desde la app. [RECOMENDACIÓN]

### G.4. ¿Reportes de repartidores de PedidosYa u otros externos?

**No aportan valor práctico y añaden ruido y riesgo legal.** Tienes razón: tener GPS habilitado en una app de terceros **no te da acceso a esos datos**. [HECHO — deducción lógica de tu propia premisa]

Alternativas legítimas evaluadas:
- **Participación voluntaria de repartidores:** posible, pero fricción alta (deben instalar tu app y recordar reportar). Valor incierto. [HIPÓTESIS]
- **Reportes puntuales sobre colectivos observados:** válido si usan tu app con consentimiento. [RECOMENDACIÓN]
- **Compartir ubicación con función propia y consentimiento explícito:** la opción más limpia. [RECOMENDACIÓN]
- **Colaboración con organizaciones locales:** alto valor institucional, bajo costo técnico. [RECOMENDACIÓN]

**Veredicto:** no persigas datos de repartidores de apps de terceros. Es ruido sin acceso autorizado.

---

## H. Integración con Bondi MDP

### H.1. Hecho crítico [3]

Según el `llms.txt` oficial de Bondi MDP: **"no hay endpoints públicos para que un agente consuma datos de arribos"** y **"Bondi MDP es una web app pensada para uso humano interactivo, no como una API"**. Además, no cubre transporte fuera de Mar del Plata (aunque menciona la línea 221 entre las líneas municipales).

Esto significa que la integración **no es un consumo de API pública**; es un **acuerdo institucional/écnico directo** con los desarrolladores (Nicolás Jiménez y Matías Celiz Ramos). [3]

### H.2. Qué desarrollar para que tu trabajo sea integrable

1. **API REST documentada (FastAPI + OpenAPI/Swagger):**
   - `GET /paradas?ciudad=&linea=221` → lista de paradas con id, nombre, lat, lon, sentido.
   - `GET /reportes/{parada_id}/{sentido}` → últimos reportes con timestamp y estado.
   - `GET /eta/{parada_id}/{sentido}` → ETA estimado + nivel de confianza + fuente.
   - `POST /reportes` → ingestar reporte ciudadano validado.
   - Formato JSON, timestamps ISO 8601, CORS configurado.

2. **Motor de predicción como paquete independiente:** instalable vía pip o como servicio separado, sin depender de Next.js.

3. **Modelo de datos normalizado:** incluir campo `fuente` (`programado` / `ciudadano` / `estimado` / `gps_oficial`) y `nivel_confianza`.

### H.3. Qué estudiar antes de contribuir

Como no hay repo público de Bondi MDP con API, estudiar:
- Su frontend público (Next.js, Tailwind, Leaflet, OSM) para mantener consistencia visual si algún día tu módulo se muestra dentro de Bondi MDP. [4]
- Su `llms.txt` y blog para entender la filosofía y qué líneas cubre. [3]
- Su cobertura de prensa (La Capital, Mi8) para entender su reputación local. [3]

### H.4. Cómo plantear la colaboración

1. Contactar directamente a Nicolás Jiménez y Matías Celiz Ramos (identificados en `llms.txt`). [3]
2. Presentar el prototipo funcionando con datos reales de la línea 221 (incluso si son pocos reportes).
3. Demostrar que **no compites** con Bondi MDP: tú cubres una zona que ellos no cubren en tiempo real (Mar Chiquita/interurbano) y con una fuente diferente (ciudadano vs. municipal).
4. Proponer un módulo opt-in, por ejemplo "Línea 221 — Estimación ciudadana (beta)", con atribución clara y descargo de responsabilidad.
5. Ofrecer ceder o licenciar el motor de predicción bajo términos que ellos definan.

---

## I. Escalabilidad (replicar en otras ciudades)

### I.1. Qué debe ser configurable (multi-tenant desde el inicio)

- Catálogo de paradas (id, nombre, coordenadas, sentido).
- Horarios de referencia por ciudad/línea.
- Zona horaria y franjas horarias (mañana/tarde/noche/madrugada).
- Filtros de outlier (ej. minutos máximos entre reportes).
- Umbrales de confianza y TTL de reportes.
- Colores y marca de la empresa/municipio (para que el módulo se vea nativo en cada ciudad).
- Fuente de datos oficial (GTFS si existe, o ninguno).

### I.2. Qué es específico de cada empresa/municipio

- Líneas de cobertura.
- Paradas físicas y su ubicación.
- Operador (Costa Azul, otra empresa, municipalidad).
- Acuerdos de datos (si hay GPS oficial o no).
- Reglas de negocio locales (ej. horario de verano/invierno en temporada turística).

### I.3. Diseño para replicación

Misma base de código, distinta instancia de base de datos/configuración por ciudad. Campo `ciudad` y `operador` en las tablas maestras. El motor de predicción es ciudad-agnosta; solo cambian los datos de entrada. [RECOMENDACIÓN]

---

## J. Riesgos y obstáculos (sin minimizar)

### Riesgos técnicos
- **Pocos reportes → estimaciones inútiles.** El efecto de red es cruel: la app solo sirve si la usa la gente, y la gente solo la usa si sirve.
- **Datos contradictorios y ruido** sin moderación.
- **Batería y privacidad** desincentivan el GPS voluntario continuo.

### Riesgos institucionales
- Sin acuerdo con Costa Azul ni con Municipalidad de General Pueyrredon / Mar Chiquita, no hay GPS oficial ni datos autorizados. [HIPÓTESIS — no hay confirmación de acuerdo]
- Bondi MDP no tiene API pública; la integración depende de buena voluntad de sus dos desarrolladores. [HECHO — [3]]
- La municipalidad puede cambiar sus datos o su app oficial ("Cuándo Llega"), afectando la percepción pública.

### Riesgos legales
- **Privacidad de ubicación** bajo Ley 25.326 (Argentina). [RECOMENDACIÓN]
- **Responsabilidad:** si un usuario pierde un colectivo por una estimación errónea, ¿quién responde? Necesario descargo de responsabilidad visible ("estimado, no garantizado"). [RECOMENDACIÓN]
- Uso de marcas "221", "Costa Azul", "Bondi MDP" sin autorización. [RECOMENDACIÓN]

### Riesgos operativos
- Mantener el catálogo de paradas actualizado (cambian paradas, se agregan, se eliminan).
- Estacionalidad turística (enero vs. julio en Mar del Plata/Chiquita).
- Moderación de reportes falsos o malintencionados.

### Riesgos de adopción
- **Pollo y huevo:** sin usuarios no hay datos; sin datos no hay usuarios.
- La línea 221 puede tener usuarios mayores con menor adopción de smartphones/apps.

---

## Roadmap por etapas

| Etapa | Objetivo | Tecnologías | Conocimientos necesarios | Entregable | Criterio de terminado | Riesgos |
|-------|----------|-------------|--------------------------|------------|----------------------|---------|
| 1. Investigación | Validar catálogo de paradas 221; contactar Bondi MDP; estudiar Tiramisu y Bondi MDP | OSM, GPS de campo, email/redes | Lectura, trabajo de campo, comunicación | Informe de viabilidad + lista de paradas validadas | Paradas confirmadas con coordenadas; contacto iniciado con Bondi MDP | No confirmar paradas/horarios |
| 2. Dataset inicial | Crear dataset v0.1: paradas + horarios de referencia etiquetados como no oficiales | CSV/JSON, Python/pandas | Estructuración de datos, documentación | `datos/referencia_v0.1.csv` + diccionario de datos | Horarios marcados explícitamente como `no_confirmado` | Mezclar histórico con oficial |
| 3. Prototipo visual | UI estilo Bondi MDP: mapa, recorrido 221, selección de sentido | Next.js, TS, Tailwind, Leaflet, OSM | Frontend, mapas | Página `/colectivo-221` visual sin datos reales | Mapa y lista renderizados correctamente | Over-engineer UI |
| 4. Consulta de horarios | Mostrar próximo servicio programado (referencia) | Next.js, JSON/CSV | Manejo de fechas/horarios | Lectura de horarios por parada y sentido | No presentar referencia como horario oficial | Presentar estimado como real |
| 5. Primera estimación matemática | Último reporte + promedio histórico por tramo + nivel de confianza | Python, pandas, FastAPI (opcional) | Estadística básica | Función de ETA + confianza en `calculos.ts` o backend | ETA calcula sin fallar con datos de prueba | Sobreconfianza en el resultado |
| 6. Recolección de observaciones | Beta cerrado: usuarios reales de la 221 reportan | Streamlit/Next.js, localStorage o SQLite | Diseño de experimento, campo | Dataset de reportes reales + reporte de precisión | ≥10 reportes válidos por semana en al menos un sentido | Pocos usuarios activos |
| 7. GPS colaborativo (post-MVP) | Opt-in de ubicación voluntaria, puntos de paso, anonimizado | Next.js, geolocation API, backend | Privacidad, consentimiento | Módulo de ubicación voluntaria | Usuarios pueden activar/desactivar rastreo de trazo | Adopción baja, rechazo por privacidad |
| 8. Validación estadística | Medir error absoluto medio vs llegadas reales; intervalos de confianza | Python, pandas, scikit-learn (opcional) | Estadística inferencial | Reporte de validación (MAE, intervalos p25/p75) | Error cuantificado y publicado | Muestra insuficiente |
| 9. API | FastAPI + PostgreSQL/PostGIS, endpoints JSON, OpenAPI | FastAPI, PostgreSQL, PostGIS | Backend, bases de datos, API REST | API documentada y probada | Endpoints responden correctamente; OpenAPI disponible | Seguridad, CORS |
| 10. Integración con Bondi MDP | Demo, propuesta de módulo opt-in, acuerdo institucional | Reuniones, documentación | Negociación, presentación | Propuesta de integración enviada | Respuesta de desarrolladores de Bondi MDP | No hay respuesta |
| 11. Replicación otras ciudades | Multi-tenant, configuración por ciudad | Mismo stack + configuración | Arquitectura multi-tenant | Segunda ciudad piloto (opcional) | Motor corre con datos de otra ciudad sin cambios de código | Dispersar esfuerzos |

**Regla de oro:** no pasar de la etapa 6 sin validar que hay usuarios reportando. Sin datos, las etapas 7-11 no tienen sentido.

---

## Evaluación final

### 1. ¿Consideras que el proyecto tiene sentido?

**Sí, como prototipo de aprendizaje, aporte cívico y posible módulo futuro para Bondi MDP.** No como negocio ni como reemplazo de Bondi MDP. Tiene sentido solo si se comunica con total honestidad como "estimación ciudadana, no GPS oficial" y si no duplica la cobertura que Bondi MDP ya ofrece en Mar del Plata. [RECOMENDACIÓN]

### 2. ¿Qué cambiarías de la propuesta original?

- **Eliminar la idea de repartidores de PedidosYa/terceros:** sin acceso a sus datos, ruido y riesgo legal.
- **No prometer ML temprano:** empezar con estadística descriptiva (promedios, intervalos, confianza); el ML solo después de miles de reportes con ground truth.
- **Etiqueta de confiabilidad desde el día 1:** nunca presentar un estimado como ubicación GPS real.
- **Descargo de responsabilidad visible:** "los tiempos son estimaciones, no garantías".
- **Mover el producto de Streamlit/localStorage a Next.js + API desde temprano:** Streamlit es buen laboratorio, pero no sirve para algo compartido e integrable.
- **No cargar el horario de la imagen como oficial:** mantenerlo en tabla separada etiquetado como referencia no confirmada.

### 3. ¿Cuál sería el MVP más inteligente?

Un MVP mínimo y honesto:
- **Web móvil (responsive), una sola línea (221), dos sentidos.**
- **Lista de paradas + mapa simple** (Leaflet/OSM).
- **Formulario de reporte ciudadano:** parada, sentido, estado ("Recién pasó"/"Está llegando"/"Estoy arriba").
- **Tablero:** último reporte por parada/sentido, minutos transcurridos, promedio histórico del tramo, ETA con nivel de confianza.
- **Etiqueta de fuente y confianza.** Sin autenticación, sin backend complejo al inicio (puede ser JSON/localStorage para validar la lógica), sin GPS de colectivos.

### 4. ¿Qué harías durante los primeros 30 días?

- **Semana 1:** Auditar código existente; definir y validar en campo el catálogo de paradas de la 221; redactar política de privacidad y descargo de responsabilidad.
- **Semana 2:** Contactar a los desarrolladores de Bondi MDP (Nicolás Jiménez, Matías Celiz Ramos) para presentar la intención de colaboración; definir estructura de datos y esquema de reportes.
- **Semana 3:** Construir dataset v0.1 (paradas + horarios de referencia etiquetados como no oficiales).
- **Semana 4:** Prototipo Next.js con lista de paradas y formulario de reporte (localStorage), sin promesas de llegada exacta. Publicar como beta cerrado para amigos/familia que usen la 221.

### 5. ¿Qué funcionalidades de Tiramisu priorizarías?

1. **Usuarios generan información de llegada compartiendo ubicación mientras viajan** (GPS voluntario opt-in) — es el núcleo de Tiramisu y el tuyo. [1][2]
2. **Distinción clara entre dato histórico y reporte en tiempo real** — alineado con tu requisito de honestidad de datos. [2]
3. **Indicador de ocupación/fullness** — útil en interurbano y accesibilidad, bajo costo de implementar. [2]
4. **Reportes de problemas/sugerencias** — bajo costo, valor institucional. [2]

No priorizar (por ahora): chat rider-to-rider, integración directa con operador oficial (no hay API), Android nativo (empezar por web).

### 6. ¿Qué tendría que demostrar para que Bondi MDP considere colaborar?

- Prototipo funcionando con **datos reales de la línea 221** (incluso si son pocos reportes).
- Estimación con **intervalo de confianza y etiqueta de fuente** (no promesas vacías).
- Código limpio, documentado y con API (FastAPI + OpenAPI) lista para consumir.
- **Disposición a no competir:** tu módulo cubre Mar Chiquita/interurbano, zona donde Bondi MDP no tiene tiempo real municipal.
- Propuesta de módulo opt-in dentro de Bondi MDP con atribución clara y sin coste para ellos.
- Demostrar que entiendes que ellos no tienen API pública y que la colaboración es institucional, no un consumo de endpoints. [3]

### 7. ¿Qué errores debería evitar para no perder tiempo?

1. Presentar una **ubicación estimada como si fuera GPS real**. (Rompe la confianza y tu propio principio ético.)
2. Cargar el **horario de la imagen como oficial**. (Dato no confirmado; genera desinformación.)
3. Construir un **backend complejo antes de tener usuarios reportando**. (Infraestructura sin datos es inútil.)
4. Intentar **replicar la cobertura de Bondi MDP** (líneas 511, 522, etc.) que ya cubre con datos municipales. (Duplicación de esfuerzo.)
5. Usar **datos de repartidores de apps de terceros sin consentimiento ni acceso autorizado**. (Riesgo legal y sin valor real.)
6. Ignorar la **privacidad** (Ley 25.326) y no permitir borrado de datos.
7. Prometer **plazos de llegada garantizados**. (Solo el GPS oficial puede aproximarse a eso, y tú no lo tienes.)
8. Depender de `localStorage` para algo que pretenda ser compartido entre dispositivos. (Tu propio prototipo Next.js ya documenta esta limitación.)

---

## Fuentes y notas metodológica

- [1] CMU HCII, "Tiramisu" (2013): https://hcii.cmu.edu/project/tiramisu — Proyecto de app móvil donde usuarios generan información de llegada compartiendo traces de ubicación; +100.000 traces en Pittsburgh; pivote de "reportar problemas" a "incertidumbre de llegada" tras trabajo de campo; arquitectura diseñada para otros sistemas de transporte.
- [2] CMU News, "Carnegie Mellon Develops iPhone App That Predicts When Bus Will Arrive", 27 jul 2011: https://www.cmu.edu/news/stories/archives/2011/july/july27_patiphoneapp.html — Tiramisu usa reportes de pasajeros y datos históricos; indicador de ocupación (fullness); próxima parada; reportes de problemas; accesibilidad con lector de pantalla; prueba de campo en Oakland: "un número pequeño de usuarios... puede proporcionar información útil en tiempo real"; alternativa para sistemas con presupuesto limitado.
- [3] Bondi MDP, `llms.txt`: https://bondimdp.com.ar/llms.txt — App independiente de Nicolás Jiménez y Matías Celiz Ramos; datos 100% Municipalidad de General Pueyrredon; no es oficial; cubre líneas incluidas 221; **no hay endpoints públicos para consumo de agentes**; PWA + Android; dark mode.
- [4] Bondi MDP, "Acerca de": https://bondimdp.com.ar/acerca — Qué es Bondi MDP, app de colectivos de Mar del Plata.
- [5] Repositorio `JCAM2327/colectivo-221-app`, `app.py` y `README.md`: formulario de reporte ciudadano, lógica de promedio de minutos entre reportes, filtros de outlier >3h, declaración de no backend/GPS/horarios oficiales, privacidad anónima.
- [6] Módulo Next.js `src/app/colectivo-221/README.md`: ruta `/colectivo-221`, localStorage, componentes `ReporteForm`/`TableroLlegadas`/`ParadaCard`, lib `tipos`/`store`/`calculos`, mismas limitaciones que el MVP Streamlit.

**Nota de honestidad:** este informe distingue hechos verificados (con fuentes [1]-[6]), hipótesis del autor (no confirmadas sobre la línea 221, Costa Azul, Mar Chiquita o conversaciones con Bondi MDP) y recomendaciones del equipo de especialistas. No se inventó información sobre Bondi MDP, Tiramisu, la línea 221 ni acuerdos con terceros.