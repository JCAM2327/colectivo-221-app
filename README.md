# 🚌 Colectivo 221

Prototipo para consultar el recorrido de la línea 221 (Mar del Plata ↔ Santa Clara) y compartir reportes ciudadanos sobre el paso del colectivo.

El repositorio contiene el MVP original en Streamlit y el módulo más avanzado en Next.js que se integra en un portfolio. La información de llegadas es colaborativa y referencial: no hay GPS de los vehículos ni horarios oficiales cargados.

## Estado del proyecto

| Implementación | Estado | Funcionalidades |
|---|---|---|
| **Next.js** (`src/app/colectivo-221/`) | Prototipo integrado en el portfolio hermano | Reportes, tablero local, consulta de horarios preparada, selector de sentido y variante, catálogo de paradas y vista de recorrido con mapa Leaflet/OpenStreetMap. |
| **Streamlit** (`app.py`) | MVP inicial | Formulario simple para reportar parada, sentido y estado. Muestra el reporte en pantalla; no lo persiste. |

### Avances recientes en Next.js

- Se incorporó un catálogo generado desde un PDF de Moovit con **147 paradas por sentido** para la variante **Mar de Cobo (MCo)**.
- El catálogo guarda sentido, orden y variante de cada parada. Por ahora ninguna parada tiene coordenadas y todas están marcadas como no validadas en campo.
- Se agregó la vista de recorrido con selección de sentido, variante, listado de paradas y mapa Leaflet con cartografía de OpenStreetMap. El mapa muestra un aviso mientras no haya coordenadas validadas; todavía no dibuja la ruta real.
- La fuente del catálogo está identificada en el módulo. Es información de terceros, no oficial y pendiente de verificación.

## Funcionalidades del módulo Next.js

- **Reportes ciudadanos:** parada, sentido y estado del colectivo: “Recién pasó”, “Está llegando” o “Estoy arriba”.
- **Tablero de llegadas:** último reporte por parada y sentido, tiempo transcurrido, frecuencia histórica y nivel de confianza heurístico.
- **Recorrido:** selección de sentido y variante, lista ordenada de paradas y mapa preparado para mostrar coordenadas cuando estén disponibles.
- **Consulta de horarios:** interfaz preparada para consultar por sentido, tipo de día y parada; el catálogo de servicios y horarios aún está vacío.
- **Persistencia local:** los reportes se guardan en `localStorage` del navegador y no se sincronizan con otros dispositivos.

Las estimaciones usan los reportes almacenados en el navegador. No representan la ubicación actual del colectivo ni garantizan una hora de llegada. Sin reportes, no hay estimación.

## Estructura

```text
app.py                              # MVP standalone en Streamlit
requirements.txt                    # Dependencia del MVP
src/app/colectivo-221/
├── page.tsx                        # Página del módulo Next.js
├── components/                     # Formularios, tablero, recorrido y mapa
├── core/
│   ├── calculos.ts                 # Cálculos de frecuencia y estimación
│   ├── datos.ts                    # Fuentes y acceso al catálogo
│   ├── datos/paradas.ts            # Catálogo generado de paradas
│   ├── store.ts                    # Persistencia local de reportes
│   └── types.ts                    # Tipos del dominio
├── map/                            # Configuración y utilidades de Leaflet
└── services/                       # Casos de uso para reportes y horarios
```

El módulo Next.js no es una aplicación autónoma. Sus aliases, componentes y estilos compartidos se resuelven dentro del portfolio hermano (`../portfolio-multidisciplinario`). No tiene `package.json`, `tsconfig.json` ni configuración Next.js propios.

## Cómo ejecutar

### Next.js

Desde la raíz del portfolio hermano, copiar `src/app/colectivo-221/` de este repositorio a `../src/app/colectivo-221/` (ajustar la ruta según la ubicación del portfolio) y ejecutar:

```bash
npm run dev
```

Abrir `http://localhost:3000/colectivo-221`. El typecheck y el build también se ejecutan desde el portfolio con `npm run typecheck` y `npm run build`.

### Streamlit

Con Python y las dependencias instaladas:

```bash
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
streamlit run app.py
```

En el entorno de desarrollo documentado, Python 3.12 está en `C:\Users\alayo\AppData\Local\Programs\Python\Python312\python.exe` y no hay `python` ni `streamlit` en el `PATH`. El entorno `.venv` está ignorado por Git.

## Datos, privacidad y limitaciones

- No hay backend ni base de datos. Streamlit no persiste reportes; Next.js los guarda solo en el navegador actual.
- Las paradas disponibles provienen de un PDF de Moovit, fuente de terceros. No están verificadas en campo ni deben presentarse como información oficial.
- El catálogo cargado corresponde a la variante MCo. Faltan coordenadas, validación de paradas, servicios y horarios de referencia.
- El mapa usa OpenStreetMap como base, pero aún no dispone de coordenadas para dibujar el recorrido.
- No hay GPS de los colectivos ni seguimiento de ubicación de quien reporta. Las estimaciones dependen de reportes locales y son orientativas.
- El módulo no solicita nombres, teléfonos ni correos.

## Documentación

- [Evaluación técnica y estratégica](EVALUACION_TECNICA.md)
- [Contexto y estructura detallada del proyecto](PROMPT_CONTEXTO.md)
- [Instrucciones para trabajar en el repositorio](AGENTS.md)

## Contribuciones

Este es un proyecto personal de aprendizaje y aporte cívico. Las mejoras al catálogo deberían conservar la fuente de los datos y distinguir claramente la información pendiente de validación.
