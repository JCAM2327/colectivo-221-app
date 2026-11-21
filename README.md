# 🚌 Colectivo 221

Sistema de estimación de llegada para la línea 221 (Mar del Plata ↔ Santa Clara, Mar Chiquita) basado en reportes ciudadanos y tiempos promedio históricos.

## ¿Qué es esto?

Este es un proyecto personal de aprendizaje y portfolio. Nació como una aplicación sencilla de **Streamlit** donde cualquier usuario puede reportar en qué parada está el colectivo y su estado ("Recién pasó", "Está llegando" o "Estoy arriba").

El objetivo es que, a partir de esos reportes, la app pueda estimar cuándo llegará el colectivo a una parada destino, usando tiempos promedio entre tramos y el último reporte conocido.

## Implementaciones del proyecto

El repositorio contiene dos versiones:

| Versión | Tecnología | Estado | Ruta / Archivo |
|---------|-----------|--------|----------------|
| **MVP original** | Streamlit (Python) | Funcional, sin persistencia | `app.py` |
| **Versión actual** | Next.js + TypeScript + Tailwind | Prototipo con `localStorage` | `src/app/colectivo-221/` |

## Estado actual (versión Next.js)

- **Prototipo funcional** dentro del sitio Next.js.
- Ruta: `/colectivo-221`.
- Los reportes se guardan en `localStorage` del navegador (solo persisten en ese dispositivo).
- No hay backend, ni base de datos, ni GPS de los colectivos.
- No se inventan paradas ni horarios oficiales: el usuario escribe el nombre de la parada.

## Qué hace la aplicación

1. **Reporte ciudadano:** cualquier persona puede indicar la parada donde está, el sentido del viaje y el estado del colectivo ("Recién pasó", "Está llegando" o "Estoy arriba").
2. **Tablero de llegadas:** muestra el último reporte conocido por parada y sentido, el tiempo transcurrido desde ese reporte y una estimación basada en el historial de reportes del navegador.
3. **Cálculo de frecuencia:** promedio de minutos entre reportes consecutivos del mismo sentido, con filtro opcional por franja horaria (mañana, tarde, noche, madrugada).
4. **Consulta de horarios programados:** permite consultar horarios de referencia por sentido del recorrido, tipo de día y parada (datos de referencia, aún sin cargar).

## Mecanismo de estimación

La estimación no es una hora exacta garantizada. Sigue esta lógica:

- Se recupera el **último reporte** para una parada y sentido dados.
- Se calculan los **minutos transcurridos** desde ese reporte.
- Se calcula el **promedio de minutos entre reportes consecutivos** del mismo sentido (filtrando valores atípicos mayores a 3 horas).
- Se muestra una frase estimativa, por ejemplo: "Último reporte: hace 12 minutos ('Está llegando'). Históricamente, los reportes en este sentido se espacian unos 18 minutos en promedio."

Si no hay reportes en una parada, la app indica claramente que no hay datos recientes. **No inventa llegadas.**

## Arquitectura del módulo Next.js

El código se organiza en capas con responsabilidades claras:

```
src/app/colectivo-221/
├── page.tsx              # Entry point (Next.js App Router)
├── components/           # Solo presentación (UI). No accede a localStorage directamente.
│   ├── ReporteForm.tsx
│   ├── TableroLlegadas.tsx
│   ├── ParadaCard.tsx
│   └── ConsultaHorarios.tsx
├── core/                 # Dominio puro (TypeScript, sin depender de Next.js)
│   ├── types.ts          # Todos los tipos del dominio (única fuente de verdad)
│   ├── store.ts          # Única persistencia: reportes en localStorage
│   ├── datos.ts          # Datos de referencia (paradas, servicios, horarios, fuentes)
│   └── calculos.ts       # Lógica pura de estimación (recibe datos como parámetro)
└── services/             # Capa de aplicación (orquesta core → UI)
    ├── reportes.ts       # Casos de uso: agregar, obtener, estimar llegadas
    └── horarios.ts       # Casos de uso: consultar horarios de referencia
```

### Capa `core/`
- **`types.ts`**: define `Sentido`, `EstadoReporte`, `Reporte`, `Parada`, `Servicio`, `Horario`, `Fuente`, `TipoDia`, `FiltroHorario` y `EstimacionLlegada`. Es la única fuente de tipos.
- **`store.ts`**: único punto de lectura/escritura de reportes en `localStorage`. Incluye validación de esquema y manejo de cuota excedida.
- **`datos.ts`**: arrays privados de referencia (vacíos hasta cargar datos reales). Acceso mediante funciones, no exposición directa de arrays mutables.
- **`calculos.ts`**: funciones puras de estimación. Reciben arrays de reportes como parámetro; no acceden a `localStorage` directamente.

### Capa `services/`
- **`reportes.ts`**: orquesta `core/store` + `core/calculos`. Expone `registrarReporte`, `listarReportes`, `estimarLlegadaParaParada`, `minutosDesdeUltimo`, etc.
- **`horarios.ts`**: orquesta `core/datos`. Expone `listarParadasPorSentido`, `buscarServicio`, `listarHorariosParaParada`, etc.

### Capa `components/`
Solo presentación. Importa de `services/` y `core/`. Nunca toca `localStorage` directamente.

## Datos de referencia vs. reportes ciudadanos

- **Datos de referencia** (`core/datos.ts`): catálogo de paradas, servicios y horarios programados. Son referencia estática, **no GPS en tiempo real**.
- **Reportes ciudadanos** (`core/store.ts`): datos generados por usuarios en `localStorage`. Son la base para la estimación de llegada colaborativa.

Nunca se presenta una ubicación estimada como si fuera GPS real.

## Cómo ejecutar localmente

### Versión Next.js (recomendada)

Desde la raíz del portfolio:

```bash
# Instalar dependencias (una sola vez)
npm install

# Servidor de desarrollo
npm run dev

# Abrir en el navegador
# http://localhost:3000/colectivo-221
```

### Versión Streamlit (MVP original)

```bash
# Crear entorno virtual
python -m venv .venv
.venv\Scripts\activate

# Instalar dependencias
pip install -r requirements.txt

# Ejecutar
streamlit run app.py
```

## Limitaciones conocidas

| Limitación | Explicación |
|------------|-------------|
| Sin backend | Los datos viven en `localStorage`. No se comparten entre dispositivos ni navegadores. |
| Sin datos oficiales | No hay horarios ni GTFS de la línea 221. Las estimaciones dependen exclusivamente de reportes de usuarios. |
| Sin paradas precargadas | Los arrays de referencia están vacíos hasta cargar datos reales. En Streamlit el usuario escribe la parada libremente. |
| Solo estimación referencial | No es una hora de llegada garantizada. Es una aproximación basada en historial local. |

## Privacidad

- Los reportes se guardan en **localStorage** del navegador.
- Si cambias de navegador, dispositivo o borras el caché, los reportes se pierden.
- No se recolectan nombres, teléfonos, correos electrónicos ni ubicación precisa.
- El ID de usuario es anónimo y solo sirve para agrupar reportes del mismo dispositivo si fuera necesario en el futuro.

## Cómo contribuir

Este es un proyecto personal de aprendizaje y portfolio. Si tenés sugerencias sobre la estructura, el cálculo de tiempos o la experiencia de usuario, podés abrir un issue o enviar un pull request en GitHub.

## Relación con Bondi MDP

Este proyecto **no compite con Bondi MDP** (bondimdp.com.ar). Bondi MDP ya cubre las líneas municipales de Mar del Plata con datos oficiales. La intención es que este prototipo, si resulta útil para la línea 221, pueda convertirse en una contribución técnica o módulo integrable a su plataforma en el futuro.

---

*Nota: este README describe el estado actual del proyecto. A medida que avance, iré actualizando tanto el código como este documento.*