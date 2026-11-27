# PROMPT DE CONTEXTO — Proyecto "Colectivo 221"

Copiá y pegá este bloque al inicio de cualquier conversación con una IA cuando necesites que entienda este proyecto. Describe qué es, qué NO es, la arquitectura real, el dominio, los datos, las dependencias externas y los gotchas conocidos.

## 1. Qué es este proyecto (resumen)

"Colectivo 221" es un proyecto personal de aprendizaje y portfolio (autor: José Carlos Alayo Mondragón / GitHub JCAM2327) para estimar la llegada del colectivo de la línea 221 (Mar del Plata ↔ Santa Clara / Mar Chiquita) a partir de reportes ciudadanos (crowdsourcing ligero) y tiempos promedio históricos.

Filosofía central: honestidad de datos. Nunca se presenta una estimación como GPS oficial ni como hora garantizada. Si no hay reportes recientes, se dice "sin datos recientes" en lugar de inventar.

Funcionalidad principal:
1. Un pasajero reporta: parada donde está (texto libre), sentido del viaje y estado del colectivo ("Recién pasó", "Está llegando" o "Estoy arriba").
2. La app guarda el reporte y muestra el último reporte conocido por parada y sentido, el tiempo transcurrido y una estimación basada en el historial de reportes (promedio de minutos entre reportes consecutivos del mismo sentido, filtrando valores atípicos mayores a 3 horas).
3. Incluye una sección de consulta de horarios de referencia (capa de servicios preparada, aunque el catálogo de datos referencia está vacío hasta cargar datos reales).
4. Se calcula un nivel de confianza heurístico (alta/media/baja/ninguna) según antigüedad del último reporte, cantidad de reportes y desviación estándar.

Privacidad por diseño: no se recolectan nombres, teléfonos, correos ni ubicación precisa de usuarios. Se usa un ID de dispositivo anónimo opcional (crypto.randomUUID) y coordenadas solo de paradas, nunca del usuario que reporta.

## 2. Qué NO es este proyecto (crítico, leer antes de proponer cambios)

- No es una app de producción ni un negocio. Es un prototipo de aprendizaje, aporte cívico y posible módulo futuro para Bondi MDP.
- No reemplaza a Bondi MDP ni duplica su cobertura de líneas municipales en Mar del Plata.
- No tiene GPS oficial de colectivos ni tiempo real garantizado. Es una estimación referencial basada en lo que usuarios reportan.
- No tiene backend ni base de datos. El MVP Streamlit no persiste nada; el módulo Next.js usa localStorage del navegador (solo ese dispositivo, no se comparte entre navegadores).
- No tiene paradas precargadas ni horarios oficiales. En core/datos.ts los arrays paradas221, servicios221, fuentes221 y horarios221 están vacíos ([]) hasta que se carguen datos reales validados. El usuario escribe el nombre de la parada libremente.
- No usa Machine Learning en el MVP. La estimación es estadística descriptiva (promedios, intervalos, confianza). El ML solo tendría sentido con miles de reportes con "ground truth".
- No tiene autenticación.
- No recopila datos personales y no debe hacerlo sin consentimiento explícito y cumplimiento de la Ley 25.326 (Argentina).
- No usa datos de repartidores de apps de terceros (PedidosYa u otras). Eso no aporta valor práctico y añade riesgo legal.
- El módulo Next.js no es ejecutable por sí solo: no tiene package.json, tsconfig.json, layout.tsx ni globals.css. Solo corre dentro del portfolio hermano (../portfolio-multidisciplinario). Sus imports @/lib/styles, @/lib/site, @/components/ui/Container, @/components/ui/SectionHead resuelven ahí.
- No tiene tests, lint, CI ni typecheck propio. El único typecheck/build es el del portfolio hermano.
- No es una API pública consumible. Bondi MDP declara en su llms.txt que no hay endpoints públicos para agentes; cualquier integración es institucional/técnica directa con sus desarrolladores.

## 3. Dos implementaciones en el mismo repositorio

### A) MVP Streamlit (fuente de verdad del repositorio)
Archivos: app.py + requirements.txt (solo streamlit).
Corre standalone: .venv/Scripts/python.exe -m streamlit run app.py -> http://localhost:8501.
Formulario simple de reporte ciudadano (parada, sentido, estado). Los reportes se muestran en pantalla pero no se guardan de forma persistente.
Python 3.12 en C:\Users\alayo\AppData\Local\Programs\Python\Python312\python.exe (no hay python ni streamlit en el PATH). Si falta .venv, crearlo con ese Python e instalar pip install -r requirements.txt. El .venv está gitignoreado.

### B) Módulo Next.js App Router (integrado en el portfolio personal)
Ruta: /colectivo-221. Stack: Next.js + TypeScript + Tailwind CSS.
Persistencia en localStorage (clave colectivo-221-reportes, ID de usuario colectivo-221-usuario-id).
Para correr localmente: copiar src/app/colectivo-221/ a ../src/app/colectivo-221/ del portfolio y ejecutar npm run dev desde ../ -> http://localhost:3000/colectivo-221.
Verificación: npm run typecheck + npm run build desde ../ (hecho el 2026-11-23).



## 4. Estructura real del repositorio (estado actual en disco)

Nota: prompt-code-review.md documenta una version anterior con carpeta lib/ (tipos.ts, store.ts, calculos.ts). El repositorio real ya fue migrado a core/ + services/ (ver AGENTS.md, gotach #2). A continuacion la estructura real.

colectivo-221-app/
├── app.py                          # MVP Streamlit (formulario de reporte ciudadano)
├── requirements.txt                # streamlit
├── README.md                       # README raíz del repositorio Streamlit
├── EVALUACION_TECNICA.md           # Evaluación estratégica y técnica (ver sección 8)
├── prompt-code-review.md           # Prompt para auditoría de código (versión previa con lib/)
├── AGENTS.md                       # Instrucciones para agentes de IA en este repo
├── .gitignore                      # Python estándar + /lib/ (solo raíz)
├── PROMPT_CONTEXTO.md              # Este archivo
└── src/app/colectivo-221/          # Módulo Next.js (solo corre dentro del portfolio hermano)
    ├── page.tsx                    # Server Component: metadata, shell, 3 paneles (reporte, tablero, horarios)
    ├── components/
    │   ├── ReporteForm.tsx         # Client Component: formulario de reporte (usa services/reportes)
    │   ├── TableroLlegadas.tsx     # Client Component: tablero agrupado por parada/sentido con filtros
    │   ├── ParadaCard.tsx          # Client Component: tarjeta individual con estado y estimación
    │   └── ConsultaHorarios.tsx    # Client Component: consulta de horarios de referencia (selects sentido/tipo de día/parada)
    ├── core/                       # Capa de dominio (única fuente de verdad, funciones puras)
    │   ├── types.ts                # Tipos: Sentido, TipoDia, EstadoReporte, FiltroHorario, Reporte,
    │   │                           # Parada, Servicio, Horario, Fuente, EstimacionLlegada + constantes ESTADOS_REPORTE, SENTIDOS
    │   ├── store.ts                # Persistencia en localStorage: agregarReporte, obtenerReportes,
    │   │                           # obtenerReportesPorParadaYSentido, obtenerUltimoReporte, limpiarReportes, obtenerUsuarioIdAnonimo
    │   ├── calculos.ts             # Lógica pura de estimación: filtrarReportes, promedioMinutosEntreReportes,
    │   │                           # minutosDesdeUltimoReporte, calcularConfianza, estimarLlegada
    │   └── datos.ts                # Datos de referencia estáticos (vacíos hasta cargar reales):
    │   │                           # obtenerParadas, obtenerServicios, obtenerFuentes, obtenerHorarios,
    │   │                           # obtenerParadasPorSentido, obtenerServicioPorSentidoYTipoDia, ...
    └── services/                   # Capa de aplicación: orquesta core/store + core/calculos
        ├── horarios.ts             # listarParadasPorSentido, buscarServicio, listarHorariosParaParada, obtenerParada, obtenerServicio
        └── reportes.ts             # registrarReporte, listarReportes, obtenerReporteUltimo, obtenerEstadisticaFrecuencia,
                                    # estimarLlegadaParaParada, minutosDesdeUltimo
    └── assets/img/221.jpg          # Imagen de referencia de la línea 221

Tipos de dominio clave (core/types.ts):
- Sentido: "Mar del Plata → Santa Clara" | "Santa Clara → Mar del Plata"
- EstadoReporte: "Recién pasó" | "Está llegando" | "Estoy arriba"
- TipoDia: "habil" | "sabado" | "domingo_feriado"
- Reporte: { id, parada, sentido, estado, timestamp (ISO 8601), usuarioId }
- Parada: { id, nombre, sentido, orden }
- Servicio: { id, sentido, tipoDia, descripcion }
- Horario: { id, paradaId, servicioId, hora (HH:mm) } — referencia programada, NO GPS tiempo real
- Fuente: { id, nombre, tipo: "municipal" | "ciudadana" | "oficial" }
- EstimacionLlegada: { minutosDesdeUltimo, promedioFrecuencia, estimado, confianza: "alta" | "media" | "baja" | "ninguna" }
- FiltroHorario: { manana (6-12), tarde (12-18), noche (18-24), madrugada (0-6) } — por defecto todos true

Reglas de negocio del cálculo (core/calculos.ts + services/reportes.ts):
- Promedio de minutos entre reportes consecutivos del mismo sentido (y parada, si se especifica).
- Outliers: diferencias > 0 y < 180 minutos (3 horas) se consideran; lo demás se descarta para no sesgar.
- estimarLlegada devuelve texto según último estado ("Está llegando" → podría llegar en cualquier momento; "Estoy arriba" → pasó hace X minutos viajando alguien arriba; otro → hace X minutos) + promedio histórico + nivel de confianza.
- Confianza heurística: alta si <10 min, ≥5 reportes, desvío <15; media si <30 min y ≥2 reportes; baja en otro caso; ninguna si no hay reporte.
- Límite razonable de 500 reportes en localStorage (slice(0, 500)).
- localStorage se lee/escribe con try/catch silencioso (cuota excedida no rompe la UX).

## 5. Stack y dependencias

- MVP: Python 3.12 + Streamlit.
- Next.js: React, TypeScript, Tailwind CSS, lucide-react (iconos: Bus, ArrowLeft, ArrowRight, Send, AlertCircle, CheckCircle2, Clock, Filter).
- Estilos compartidos (externos al módulo, resuelven en el portfolio): @/lib/styles exporta buttonPrimary, buttonSecondary, selectClass, chipClass, tagClass (y otros). No duplicar estos estilos dentro del módulo.
- UI del portfolio (externos): @/components/ui/Container, @/components/ui/SectionHead; @/lib/site exporta siteConfig (con links.github).
- No hay package.json ni node_modules en este repo para el módulo Next.js.

## 6. Documentos asociados y su propósito

| Archivo | Qué es | Para qué sirve |
|---|---|---|
| AGENTS.md | Instrucciones para agentes de IA en este repo | Comandos, estructura, gotchas verificados, convenciones de git (commits en inglés, imperativo; no pushear sin pedir). |
| EVALUACION_TECNICA.md | Evaluación estratégica y técnica (equipo multidisciplinario, 20 nov 2026) | Veredicto: tiene sentido como prototipo/aporte cívico/posible módulo Bondi MDP, no como negocio. Análisis de Tiramisu (CMU), Bondi MDP, viabilidad sin GPS, estrategia de datos, matemática, arquitectura (Next.js + FastAPI + PostgreSQL/PostGIS + Leaflet), UX, privacidad (Ley 25.326), integración con Bondi MDP, escalabilidad multi-ciudad, riesgos, roadmap de 11 etapas. |
| prompt-code-review.md | Prompt de auditoría de código | Template para revisión senior de código (bugs, seguridad, calidad, rendimiento, accesibilidad, TS, documentación). Documenta una versión previa con lib/. |
| README.md (raíz y módulo) | Documentación de usuario | Descripción del proyecto, mecanismo de estimación, limitaciones importantes, privacidad, cómo ejecutar, cómo contribuir. |

## 7. Gotchas verificados (no volver a caer en ellos)

1. page.tsx es Server Component. No pasarle event handlers a ReporteForm (Client Component) — next build falla con "Event handlers cannot be passed to Client Component props". En el page.tsx actual se renderiza <ReporteForm /> sin props (onExito quedó sin uso y se eliminó del llamado).
2. Una sola capa de dominio: core/ + services/ (la vieja lib/ fue eliminada el 2026-11-23). Los componentes importan de @/app/colectivo-221/services/... o core/types; @/lib/styles es el único import externo al módulo.
3. .gitignore arreglado: la línea es /lib/ (solo raíz); antes lib/ sin barra tapaba src/app/colectivo-221/lib/ y rompía clones frescos.
4. Imports mezclados: componentes usan alias @/app/colectivo-221/... y también relativos ../core/... Mantener el estilo del archivo al editar.
5. En este entorno no hay python ni streamlit en el PATH. Python 3.12 vive en C:\Users\alayo\AppData\Local\Programs\Python\Python312\python.exe.
6. Rama main, remoto https://github.com/JCAM2327/colectivo-221-app.git. Commits en inglés, imperativo. No pushear sin que el usuario lo pida.

## 8. Veredicto de evaluación técnica (resumido de EVALUACION_TECNICA.md)

¿Tiene sentido el proyecto? Sí, como prototipo de aprendizaje, aporte cívico y posible módulo futuro para Bondi MDP. No como negocio ni como reemplazo de Bondi MDP. Tiene sentido solo si se comunica con total honestidad como "estimación ciudadana, no GPS oficial" y si no duplica la cobertura que Bondi MDP ya ofrece en Mar del Plata.

Mayor riesgo: no es tecnológico, es de adopción y datos. Sin reportes constantes el tablero queda vacío; sin GPS oficial no se distingue una ubicación observada de una estimación. Efecto "pollo y huevo": sin usuarios no hay datos; sin datos no hay usuarios.

Regla de oro del roadmap: no pasar de la etapa de recolección de reportes reales sin validar que hay usuarios reportando. Sin datos, las etapas posteriores (GPS colaborativo, API, integración con Bondi MDP) no tienen sentido.

MVP más inteligente recomendado: web móvil responsive, una sola línea (221), dos sentidos; lista de paradas + mapa simple (Leaflet/OSM); formulario de reporte ciudadano; tablero con último reporte, minutos transcurridos, promedio histórico y ETA con nivel de confianza; sin autenticación, sin backend complejo al inicio, sin GPS de colectivos.

## 9. Cómo comportarse como experto en este proyecto

Si se te pide modificar, revisar o extender el código:
1. Partí siempre de los archivos reales en disco (core/ + services/), no de la versión lib/ de prompt-code-review.md.
2. Respeta la separación: core/ = dominio y funciones puras; services/ = orquestación para la UI; components/ = UI; page.tsx = Server Component sin handlers a clientes.
3. Nunca presentes una estimación de llegada como hora garantizada ni como GPS oficial. Incluí etiquetas de fuente y confianza.
4. No agregues backend, base de datos, autenticación, ML ni horarios precargados sin validar primero que hay usuarios reportando.
5. Mantén la privacidad: no nombres, teléfonos, emails ni ubicación precisa de usuarios.
6. Antes de tocar código que se copie al portfolio, leé ../AGENTS.md y verificá con npm run typecheck + npm run build desde ../.
7. Los commits van en inglés, imperativo, y no se pushean sin pedir.

Fin del contexto.
