# 🚌 Colectivo 221

Prototipo para consultar el recorrido de la línea 221 (Mar del Plata ↔ Santa Clara) y compartir reportes ciudadanos sobre el paso del colectivo.

El repositorio contiene el MVP original en Streamlit y la aplicación Next.js independiente. La información de llegadas es colaborativa y referencial: no hay GPS de los vehículos ni horarios oficiales cargados.

## Estado del proyecto

| Implementación | Estado | Funcionalidades |
|---|---|---|
| **Next.js** (`src/features/colectivo-221/`, ruta en `src/app/`) | Aplicación autónoma en Next.js 15 | Reportes, tablero local, consulta de horarios preparada, selector de sentido y variante, catálogo de paradas y vista de recorrido con mapa Leaflet/OpenStreetMap. |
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
app.py
requirements.txt
src/
├── app/                            # Rutas App Router y configuración global
│   └── colectivo-221/page.tsx      # Entrada de ruta, delega a la feature
├── components/ui/                  # Container, SectionHead
├── features/colectivo-221/
│   ├── arrivals/                   # Tablero y tarjeta de llegada
│   ├── domain/                     # Tipos, cálculos, datos, persistencia
│   │   └── data/paradas.ts         # Catálogo de paradas
│   ├── maps/                       # Integración cliente Leaflet
│   ├── reports/                    # Formulario de reportes
│   ├── routes/                     # Recorrido, listado y selección de paradas
│   ├── schedules/                  # Consulta de horarios
│   └── services/                   # Casos de uso para reportes y horarios
└── lib/                            # Estilos y configuración compartidos
```

La aplicación Next.js es independiente del Portfolio y tiene sus propias dependencias, configuración y componentes visuales locales. La ruta principal `/` redirige a `/colectivo-221`. `src/app/` se limita al enrutamiento; la lógica del producto pertenece a `src/features/colectivo-221/`.

## Cómo ejecutar

### Next.js

Desde la raíz de este repositorio:

```bash
npm install
npm run dev
```

Abrir `http://localhost:3000/colectivo-221`. Para verificar tipos y preparar el despliegue:

```bash
npx tsc --noEmit
npm run build
```

Actualmente no hay una suite de pruebas automatizadas ni un runner configurado. Las funciones de cálculo del dominio son candidatas a pruebas unitarias cuando se incorpore esa infraestructura.

### Despliegue en Vercel

1. Importar en Vercel el repositorio `JCAM2327/colectivo-221-app`.
2. Dejar **Root Directory** en `./` y el framework en **Next.js**.
3. No definir comandos de instalación, build ni salida personalizados; Vercel detecta `npm install` y `next build` desde `package.json`.
4. (Opcional) Configurar `NEXT_PUBLIC_SITE_URL` con la URL pública del sitio. El enlace al código ya apunta a este repositorio.
5. Seleccionar **Deploy**. La aplicación quedará disponible en `/colectivo-221` y `/` redirigirá a esa ruta.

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
