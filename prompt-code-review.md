# Prompt: Auditoría de código — Colectivo 221

Actuá como un ingeniero de software senior realizando una revisión de código exhaustiva. A continuación recibís el proyecto completo "Colectivo 221": un prototipo de estimación de llegada de un colectivo (línea Mar del Plata ↔ Santa Clara) basado en reportes ciudadanos, con dos implementaciones:

1. **Versión Streamlit (MVP original):** `app.py` + `requirements.txt` — formulario simple, sin persistencia.
2. **Módulo Next.js (versión actual en el portfolio):** `src/app/colectivo-221/` — React + TypeScript + Tailwind, persistencia en `localStorage`, componentes de formulario, tablero de llegadas y lógica de estimación.

## Tu tarea

Revisá el código de todos los archivos adjuntos y entregá:

1. **Bugs y errores funcionales** — con ruta y número de línea, explicación y fix propuesto.
2. **Problemas de seguridad y privacidad** — especialmente en el manejo de `localStorage`, inyección de datos y exposición de información.
3. **Problemas de calidad de código** — código muerto, duplicación, inconsistencias, mal manejo de estados, efectos secundarios en render, etc.
4. **Problemas de rendimiento** — cálculos innecesarios en render, dependencias de `useMemo`/`useCallback` mal declaradas, lecturas sincrónicas de `localStorage` durante el render, etc.
5. **Accesibilidad y UX** — labels, aria, mensajes de error, estados vacíos.
6. **Buenas prácticas de TypeScript** — tipos débiles, `any` implícitos, casts inseguros.
7. **Documentación** — inconsistencias entre README y código real.

## Formato de salida esperado

Para cada hallazgo:

```
### [SEVERIDAD] Título del hallazgo
- **Archivo:** ruta/archivo.tsx:línea
- **Problema:** descripción concisa
- **Impacto:** qué puede fallar en producción
- **Fix propuesto:** código o pasos concretos
```

Severidad: `CRITICAL` | `HIGH` | `MEDIUM` | `LOW` | `INFO`.

Terminá con:
- Un **resumen ejecutivo** (top 5 hallazgos más importantes).
- Una **lista de prioridades** ordenada de lo que arreglar primero.

## Reglas

- No inventes archivos que no estén adjuntos.
- Si algo depende de módulos externos no incluidos (ej. `@/components/ui/Container`, `@/lib/styles`), menciónalo como supuesto en lugar de asumir su comportamiento.
- Cité siempre `archivo:línea` para cada hallazgo.
- Respondé en español.

---

## Archivos del proyecto

### 1. `app.py`

```python
import streamlit as st
from datetime import datetime

st.set_page_config(
    page_title="Colectivo 221",
    page_icon="🚌",
    layout="centered"
)

st.title("🚌 Colectivo 221")
st.caption("Mar del Plata ↔ Santa Clara")

st.markdown("### 📍 Reporte ciudadano")

parada = st.text_input("Parada donde estás")
sentido = st.selectbox("Sentido del colectivo", ["Mar del Plata → Santa Clara", "Santa Clara → Mar del Plata"])
estado = st.selectbox("Estado", ["Recién pasó", "Está llegando", "Estoy arriba"])

if st.button("Enviar reporte"):
    if parada:
        st.success("✅ Reporte enviado")
        st.write({
            "parada": parada,
            "sentido": sentido,
            "estado": estado,
            "hora": datetime.now().strftime("%H:%M")
        })
    else:
        st.warning("⚠️ Completá la parada")
```

### 2. `requirements.txt`

```text
streamlit
```

### 3. `README.md` (raíz)

````markdown
# 🚌 Colectivo 221

Aplicativo para estimar la llegada del colectivo de la línea 221 (Mar del Plata ↔ Santa Clara) a partir de reportes ciudadanos y tiempos promedio históricos.

## ¿Qué es esto?

Este es un proyecto personal en desarrollo. Nació como una aplicación sencilla de Streamlit donde cualquier usuario puede reportar en qué parada está el colectivo y su estado ("Recién pasó", "Está llegando", "Estoy arriba").

El objetivo siguiente es que, a partir de esos reportes, la app pueda estimar cuándo llegará el colectivo a una parada destino, usando tiempos promedio entre tramos y el último reporte conocido.

## Estado actual

- Versión mínima funcional (MVP): formulario de reporte ciudadano en Streamlit.
- Los reportes se muestran en pantalla pero **no se guardan de forma persistente**.
- Aún no hay cálculo de llegada estimada.
- No hay base de datos, ni mapa, ni autenticación.

## Mecanismo propuesto para estimar la llegada

### 1. Reporte ciudadano (crowdsourcing)
Cada pasajero informa:
- Parada donde está.
- Sentido del viaje (Mar del Plata → Santa Clara o Santa Clara → Mar del Plata).
- Estado del colectivo en esa parada.
- Fecha y hora del reporte.

### 2. Último reporte conocido
La app recupera el reporte más reciente para cada parada y sentido. Ese es el "ancla" de partida.

### 3. Tiempo promedio histórico entre paradas
A partir del historial de reportes, calculo el promedio de minutos que tarda el colectivo en recorrer cada tramo (parada A → parada B) para cada sentido y franja horaria.

### 4. Cálculo de llegada estimada
Si el último reporte en la parada actual ocurrió a la hora `t`, y el tiempo promedio hacia la parada destino es `m` minutos, la llegada estimada es `t + m`.

Puedo refinar esto separando por:
- Día de semana vs fin de semana.
- Franjas horarias (mañana, tarde, noche).
- Clima o tráfico, si dispongo de esa información en el futuro.

### 5. Escenario ideal (futuro)
Si los colectivos comparten su posición GPS, podría usar interpolación o un filtro de Kalman para estimar la posición actual y la distancia restante. Hoy no cuento con esos datos, por lo que me baso en lo que los usuarios reportan.

## Arquitectura sugerida

| Capa | Tecnología | Propósito |
|------|-----------|-----------|
| Frontend | Streamlit (actual) | Formulario de reporte y tablero de llegadas |
| Persistencia | SQLite o archivo CSV | Guardar reportes con timestamp |
| Cálculo | Python + pandas | Promedios de tiempo entre paradas por franja horaria |
| Despliegue | Streamlit Community Cloud / Render | Hospedaje de la aplicación |

## Cómo ejecutar localmente

1. Cloná el repositorio:
   ```bash
   git clone https://github.com/JCAM2327/colectivo-221-app.git
   cd colectivo-221-app
   ```

2. Creá un entorno virtual e instalá dependencias:
   ```bash
   python -m venv .venv
   .venv\Scripts\activate
   pip install -r requirements.txt
   ```

3. Ejecutá la app:
   ```bash
   streamlit run app.py
   ```

## Estructura del proyecto

```
colectivo-221-app/
├── app.py          # Aplicación Streamlit principal
├── requirements.txt # Dependencias (actualmente solo streamlit)
├── README.md       # Este archivo
└── .gitignore      # Archivos ignorados por Git
```

## Base de datos (próximo paso)

En lugar de solo mostrar el reporte en pantalla, planeo guardarlo en una tabla ligera con columnas como:

| Columna | Tipo | Descripción |
|---------|------|-------------|
| id | entero | Identificador del reporte |
| timestamp | datetime | Fecha y hora del reporte |
| parada | texto | Parada donde se reportó |
| sentido | texto | Sentido del viaje |
| estado | texto | "Recién pasó", "Está llegando", "Estoy arriba" |
| usuario_id | texto | ID anónimo opcional del dispositivo |

No recolectaré nombres, teléfonos, correos ni ubicaciones precisas de usuarios particulares.

## Limitaciones importantes

- Sin datos oficiales de horarios ni GPS de los colectivos, cualquier estimación de llegada es una aproximación basada en reportes de usuarios.
- Si en una hora determinada no hay reportes, la app no puede inventar una llegada.
- No publicaré horarios ni paradas que no existan en la ruta real.
- No presentaré este proyecto como terminado si aún es un prototipo. Está en etapa de idea / desarrollo inicial.

## Privacidad

Los datos que se guarden serán mínimos y anónimos. No publicaré información personal de quienes reporten. Si en el futuro muestro un mapa, usaré coordenadas de paradas, no del usuario que envía el reporte.

## Cómo contribuir

Este es un proyecto personal de aprendizaje y portfolio. Si tenés sugerencias sobre el cálculo de tiempos, la estructura de datos o la experiencia de usuario, podés abrir un issue o enviarme un pull request en GitHub.

## Contacto

Podés encontrarme en mi portfolio o en GitHub.

---

*Nota: este README describe el estado actual y los objetivos del proyecto. A medida que avance, iré actualizando tanto el código como este documento.*
````

### 4. `.gitignore`

```gitignore
# Byte-compiled / optimized / DLL files
__pycache__/
*.py[codz]
*$py.class

# C extensions
*.so

# Distribution / packaging
.Python
build/
develop-eggs/
dist/
downloads/
eggs/
.eggs/
lib/
lib64/
parts/
sdist/
var/
wheels/
share/python-wheels/
*.egg-info/
.installed.cfg
*.egg
MANIFEST

# PyInstaller
#  Usually these files are written by a python script from a template
#  before PyInstaller builds the exe, so as to inject date/other infos into it.
*.manifest
*.spec

# Installer logs
pip-log.txt
pip-delete-this-directory.txt

# Unit test / coverage reports
htmlcov/
.tox/
.nox/
.coverage
.coverage.*
.cache
nosetests.xml
coverage.xml
*.cover
*.py.cover
.hypothesis/
.pytest_cache/
cover/

# Translations
*.mo
*.pot

# Django stuff:
*.log
local_settings.py
db.sqlite3
db.sqlite3-journal

# Flask stuff:
instance/
.webassets-cache

# Scrapy stuff:
.scrapy

# Sphinx documentation
docs/_build/

# PyBuilder
.pybuilder/
target/

# Jupyter Notebook
.ipynb_checkpoints

# IPython
profile_default/
ipython_config.py

# pyenv
#   For a library or package, you might want to ignore these files since the code is
#   intended to run in multiple environments; otherwise, check them in:
# .python-version

# pipenv
#   According to pypa/pipenv#598, it is recommended to include Pipfile.lock in version control.
#   However, in case of collaboration, if having platform-specific dependencies or dependencies
#   having no cross-platform support, pipenv may install dependencies that don't work, or not
#   install all needed dependencies.
#Pipfile.lock

# UV
#   Similar to Pipfile.lock, it is generally recommended to include uv.lock in version control.
#   This is especially recommended for binary packages to ensure reproducibility, and is more
#   commonly ignored for libraries.
#uv.lock

# poetry
#   Similar to Pipfile.lock, it is generally recommended to include poetry.lock in version control.
#   This is especially recommended for binary packages to ensure reproducibility, and is more
#   commonly ignored for libraries.
#   https://python-poetry.org/docs/basic-usage/#commit-your-poetrylock-file-to-version-control
#poetry.lock
#poetry.toml

# pdm
#   Similar to Pipfile.lock, it is generally recommended to include pdm.lock in version control.
#   pdm recommends including project-wide configuration in pdm.toml, but excluding .pdm-python.
#   https://pdm-project.org/en/latest/usage/project/#working-with-version-control
#pdm.lock
#pdm.toml
.pdm-python
.pdm-build/

# pixi
#   Similar to Pipfile.lock, it is generally recommended to include pixi.lock in version control.
#pixi.lock
#   Pixi creates a virtual environment in the .pixi directory, just like venv module creates one
#   in the .venv directory. It is recommended not to include this directory in version control.
.pixi

# PEP 582; used by e.g. github.com/David-OConnor/pyflow and github.com/pdm-project/pdm
__pypackages__/

# Celery stuff
celerybeat-schedule
celerybeat.pid

# SageMath parsed files
*.sage.py

# Environments
.env
.envrc
.venv
env/
venv/
ENV/
env.bak/
venv.bak/

# Spyder project settings
.spyderproject
.spyproject

# Rope project settings
.ropeproject

# mkdocs documentation
/site

# mypy
.mypy_cache/
.dmypy.json
dmypy.json

# Pyre type checker
.pyre/

# pytype static type analyzer
.pytype/

# Cython debug symbols
cython_debug/

# PyCharm
#  JetBrains specific template is maintained in a separate JetBrains.gitignore that can
#  be found at https://github.com/github/gitignore/blob/main/Global/JetBrains.gitignore
#  and can be added to the global gitignore or merged into this file.  For a more nuclear
#  option (not recommended) you can uncomment the following to ignore the entire idea folder.
#.idea/

# Abstra
# Abstra is an AI-powered process automation framework.
# Ignore directories containing user credentials, local state, and settings.
# Learn more at https://abstra.io/docs
.abstra/

# Visual Studio Code
#  Visual Studio Code specific template is maintained in a separate VisualStudioCode.gitignore 
#  that can be found at https://github.com/github/gitignore/blob/main/Global/VisualStudioCode.gitignore
#  and can be added to the global gitignore or merged into this file. However, if you prefer, 
#  you could uncomment the following to ignore the entire vscode folder
# .vscode/

# Ruff stuff:
.ruff_cache/

# PyPI configuration file
.pypirc

# Cursor
#  Cursor is an AI-powered code editor. `.cursorignore` specifies files/directories to
#  exclude from AI features like autocomplete and code analysis. Recommended for sensitive data
#  refer to https://docs.cursor.com/context/ignore-files
.cursorignore
.cursorindexingignore

# Marimo
marimo/_static/
marimo/_lsp/
__marimo__/
```

### 5. `src/app/colectivo-221/page.tsx`

```tsx
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Bus } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { SectionHead } from "@/components/ui/SectionHead";
import { ReporteForm } from "./components/ReporteForm";
import { TableroLlegadas } from "./components/TableroLlegadas";
import { buttonPrimary } from "@/lib/styles";
import { siteConfig } from "@/lib/site";

export const metadata: Metadata = {
  title: "Colectivo 221 — Llegada estimada",
  description:
    "Aplicativo para estimar la llegada del colectivo de la línea 221 (Mar del Plata ↔ Santa Clara) a partir de reportes ciudadanos y tiempos promedio históricos.",
  alternates: { canonical: "/colectivo-221" },
};

export default function Colectivo221Page() {
  return (
    <Container className="py-10 sm:py-14">
      <Link
        href="/"
        className="inline-flex items-center gap-2 text-sm font-medium text-muted transition-colors hover:text-ink mb-6"
      >
        <ArrowLeft
          aria-hidden="true"
          className="h-4 w-4 transition-transform duration-200 group-hover:-translate-x-0.5 motion-reduce:transform-none"
        />
        Volver al inicio
      </Link>

      <section className="max-w-[680px]">
        <SectionHead
          eyebrow="Transporte público · Proyecto personal"
          title="Colectivo 221: ¿cuándo llega?"
          lead={
            "Esta aplicación es un experimento para estimar la llegada del colectivo de la línea 221 (Mar del Plata ↔ Santa Clara) a partir de reportes de pasajeros y tiempos promedio entre paradas."
          }
          titleId="colectivo-221-title"
        />

        <div className="mt-8 grid gap-6 sm:grid-cols-[1fr_1fr]">
          <div className="rounded-panel border border-line bg-surface p-6 sm:p-8 shadow-card">
            <div className="flex items-center gap-3 mb-4">
              <Bus className="h-5 w-5 text-accent" aria-hidden="true" />
              <h3 className="text-lg font-bold text-ink">Reportar una parada</h3>
            </div>
            <p className="text-sm text-muted mb-4">
              Si estás en una parada y viste el colectivo, contanos el estado.
              Tu reporte ayuda a quien viene detrás.
            </p>
            <ReporteForm onExito={() => {}} />
          </div>

          <div className="rounded-panel border border-line bg-surface p-6 sm:p-8 shadow-card">
            <div className="flex items-center gap-3 mb-4">
              <Bus className="h-5 w-5 text-accent" aria-hidden="true" />
              <h3 className="text-lg font-bold text-ink">Tablero de llegadas</h3>
            </div>
            <p className="text-sm text-muted mb-4">
              Último reporte conocido por parada, tiempo transcurrido y una
              estimación basada en el historial de este navegador.
            </p>
            <TableroLlegadas />
          </div>
        </div>
      </section>

      <section className="mt-12 sm:mt-16 max-w-[680px] rounded-panel border border-line bg-surface p-6 sm:p-8 shadow-card">
        <h2 className="text-lg font-bold text-ink mb-3">¿Cómo se calcula la llegada?</h2>
        <ul className="list-disc list-inside text-sm text-muted space-y-2">
          <li>
            Cada pasajero reporta la parada, el sentido y el estado del
            colectivo ("Recién pasó", "Está llegando" o "Estoy arriba").
          </li>
          <li>
            La app guarda el último reporte por parada y sentido en tu
            navegador (localStorage).
          </li>
          <li>
            Calcula el promedio de minutos entre reportes consecutivos del
            mismo sentido para dar una referencia de frecuencia.
          </li>
          <li>
            La llegada estimada se expresa como tiempo transcurrido desde el
            último reporte, no como una hora exacta garantizada.
          </li>
        </ul>

        <div className="mt-6 rounded-control border border-line bg-surface-muted p-4 text-sm text-muted">
          <p className="font-semibold text-ink mb-1">Limitaciones importantes</p>
          <ul className="list-disc list-inside space-y-1">
            <li>
              Los datos solo se guardan en este dispositivo. Si cambias de
              navegador o borras el caché, se pierden los reportes.
            </li>
            <li>
              No hay datos oficiales de horarios ni GPS de los colectivos, así
              que cualquier estimación es una aproximación basada en lo que los
              usuarios reportan.
            </li>
            <li>
              No se recolectan nombres, teléfonos, correos ni ubicación
              precisa de nadie.
            </li>
          </ul>
        </div>
      </section>

      <div className="mt-10 sm:mt-14 text-center">
        <Link
          href={siteConfig.links.github || "#"}
          target="_blank"
          rel="noopener noreferrer"
          className={buttonPrimary}
        >
          Ver código en GitHub
          <ArrowRight className="h-4 w-4 ml-2" aria-hidden="true" />
        </Link>
      </div>
    </Container>
  );
}
```

### 6. `src/app/colectivo-221/README.md`

````markdown
# 🚌 Colectivo 221 — Llegada estimada

Módulo dentro del portfolio personal de José Carlos Alayo Mondragón. Aplicativo web (Next.js + TypeScript + Tailwind CSS) para estimar la llegada del colectivo de la línea 221 (Mar del Plata ↔ Santa Clara) a partir de reportes ciudadanos y tiempos promedio históricos.

## Estado actual

- **Prototipo funcional** dentro del sitio Next.js.
- Ruta: `/colectivo-221`.
- Los reportes se guardan en `localStorage` del navegador (solo persisten en ese dispositivo).
- No hay backend, ni base de datos, ni GPS de los colectivos.
- No se inventan paradas ni horarios oficiales: el usuario escribe el nombre de la parada.

## Qué hace esta aplicación

1. **Reporte ciudadano:** cualquier persona puede indicar la parada donde está, el sentido del viaje y el estado del colectivo ("Recién pasó", "Está llegando" o "Estoy arriba").
2. **Tablero de llegadas:** muestra el último reporte conocido por parada y sentido, el tiempo transcurrido desde ese reporte y una estimación basada en el historial de reportes del navegador.
3. **Cálculo de frecuencia:** promedio de minutos entre reportes consecutivos del mismo sentido, con filtro opcional por franja horaria (mañana, tarde, noche, madrugada).

## Mecanismo de estimación

La estimación no es una hora exacta garantizada. Sigue esta lógica:

- Se recupera el **último reporte** para una parada y sentido dados.
- Se calculan los **minutos transcurridos** desde ese reporte.
- Se calcula el **promedio de minutos entre reportes consecutivos** del mismo sentido (filtrando valores atípicos mayores a 3 horas).
- Se muestra una frase estimativa, por ejemplo: "Último reporte: hace 12 minutos ('Está llegando'). Históricamente, los reportes en este sentido se espacian unos 18 minutos en promedio."

Si no hay reportes en una parada, la app indica claramente que no hay datos recientes. No inventa llegadas.

## Persistencia y privacidad

- Los reportes se guardan en **localStorage** del navegador.
- Si cambias de navegador, dispositivo o borras el caché, los reportes se pierden.
- No se recolectan nombres, teléfonos, correos electrónicos ni ubicación precisa.
- El ID de usuario es anónimo y solo sirve para agrupar reportes del mismo dispositivo si fuera necesario en el futuro.

## Estructura del módulo

```
src/app/colectivo-221/
├── page.tsx            # Página Next.js (server component, metadata y shell)
├── README.md           # Este archivo
├── lib/
│   ├── tipos.ts        # Tipos: Reporte, Sentido, EstadoReporte, FiltroHorario
│   ├── store.ts        # Persistencia en localStorage (agregar, obtener, filtrar)
│   └── calculos.ts     # Lógica de estimación (promedio, minutos desde último, estimado)
└── components/
    ├── ReporteForm.tsx     # Formulario de reporte ciudadano ('use client')
    ├── TableroLlegadas.tsx # Tablero agrupado por parada y sentido ('use client')
    └── ParadaCard.tsx      # Tarjeta individual de parada con estado y estimación
```

## Cómo ejecutar localmente

Desde la raíz del portfolio:

```bash
# Instalar dependencias (una sola vez)
npm install

# Servidor de desarrollo
npm run dev

# Abrir en el navegador
# http://localhost:3000/colectivo-221
```

## Limitaciones conocidas

| Limitación | Explicación |
|------------|-------------|
| Sin backend | Los datos viven en `localStorage`. No se comparten entre dispositivos ni navegadores. |
| Sin datos oficiales | No hay horarios ni GTFS de la línea 221. Las estimaciones dependen exclusivamente de reportes de usuarios. |
| Sin paradas precargadas | El usuario escribe el nombre de la parada. La app no asume paradas específicas para no inventar información. |
| Solo estimación referencial | No es una hora de llegada garantizada. Es una aproximación basada en historial local. |

## Cómo contribuir

Este es un proyecto personal de aprendizaje y portfolio. Si tenés sugerencias sobre el cálculo de tiempos, la estructura de datos o la experiencia de usuario, podés abrir un issue o enviar un pull request en GitHub.

## Relación con el repositorio original

El prototipo inicial en Streamlit vive en el repositorio separado `colectivo-221-app`. Esta versión Next.js es la implementación integrada en el portfolio personal y sigue la misma idea: reportes ciudadanos + tiempos promedio para estimar llegadas.

---

*Nota: este documento describe el estado actual del módulo. A medida que avance, iré actualizando tanto el código como este README.*
````

### 7. `src/app/colectivo-221/lib/tipos.ts`

```ts
export type Sentido = "Mar del Plata → Santa Clara" | "Santa Clara → Mar del Plata";

export type EstadoReporte = "Recién pasó" | "Está llegando" | "Estoy arriba";

export interface Reporte {
  id: string;
  parada: string;
  sentido: Sentido;
  estado: EstadoReporte;
  timestamp: string; // ISO 8601
  usuarioId: string; // ID anónimo generado en el navegador
}

export interface ParadaEstado {
  parada: string;
  sentido: Sentido;
  ultimoReporte: Reporte | null;
  llegadaEstimada: string | null; // HH:mm
  minutosEstimados: number | null;
  reportesRecientes: Reporte[];
}

export interface FiltroHorario {
  manana: boolean;   // 06:00 - 12:00
  tarde: boolean;    // 12:00 - 18:00
  noche: boolean;    // 18:00 - 00:00
  madrugada: boolean;// 00:00 - 06:00
}

export const FILTRO_HORARIO_POR_DEFECTO: FiltroHorario = {
  manana: true,
  tarde: true,
  noche: true,
  madrugada: true,
};

export const ESTADOS_REPORTE: { value: EstadoReporte; label: string; tono: "info" | "warning" | "success" }[] = [
  { value: "Recién pasó", label: "Recién pasó", tono: "info" },
  { value: "Está llegando", label: "Está llegando", tono: "warning" },
  { value: "Estoy arriba", label: "Estoy arriba", tono: "success" },
];

export const SENTIDOS: { value: Sentido; label: string }[] = [
  { value: "Mar del Plata → Santa Clara", label: "Mar del Plata → Santa Clara" },
  { value: "Santa Clara → Mar del Plata", label: "Santa Clara → Mar del Plata" },
];
```

### 8. `src/app/colectivo-221/lib/store.ts`

```ts
import type { Reporte, EstadoReporte, Sentido } from "./tipos";

const STORAGE_KEY = "colectivo-221-reportes";
const USUARIO_ID_KEY = "colectivo-221-usuario-id";

function generarId(): string {
  return crypto.randomUUID();
}

function obtenerUsuarioId(): string {
  if (typeof window === "undefined") return generarId();
  let id = localStorage.getItem(USUARIO_ID_KEY);
  if (!id) {
    id = generarId();
    localStorage.setItem(USUARIO_ID_KEY, id);
  }
  return id;
}

function leerReportes(): Reporte[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parseados = JSON.parse(raw);
    if (!Array.isArray(parseados)) return [];
    return parseados as Reporte[];
  } catch {
    return [];
  }
}

function guardarReportes(reportes: Reporte[]): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(reportes));
}

export function agregarReporte({
  parada,
  sentido,
  estado,
}: {
  parada: string;
  sentido: Sentido;
  estado: EstadoReporte;
}): Reporte {
  const reportes = leerReportes();
  const reporte: Reporte = {
    id: generarId(),
    parada: parada.trim(),
    sentido,
    estado,
    timestamp: new Date().toISOString(),
    usuarioId: obtenerUsuarioId(),
  };
  const siguiente = [reporte, ...reportes].slice(0, 500); // límite razonable
  guardarReportes(siguiente);
  return reporte;
}

export function obtenerReportes(): Reporte[] {
  return leerReportes();
}

export function obtenerReportesPorParadaYSentido(
  parada: string,
  sentido: Sentido
): Reporte[] {
  return leerReportes().filter(
    (r) => r.parada.toLowerCase() === parada.toLowerCase() && r.sentido === sentido
  );
}

export function obtenerUltimoReporte(
  parada: string,
  sentido: Sentido
): Reporte | null {
  const reportes = obtenerReportesPorParadaYSentido(parada, sentido);
  if (reportes.length === 0) return null;
  return reportes[0]; // ya vienen ordenados de más reciente a más antiguo
}

export function limpiarReportes(): void {
  if (typeof window === "undefined") return;
  localStorage.removeItem(STORAGE_KEY);
}

export function obtenerUsuarioIdAnonimo(): string {
  return obtenerUsuarioId();
}
```

### 9. `src/app/colectivo-221/lib/calculos.ts`

```ts
import type { Reporte, Sentido, FiltroHorario } from "./tipos";
import { FILTRO_HORARIO_POR_DEFECTO } from "./tipos";
import { obtenerReportes } from "./store";

function enFranjaHoraria(fecha: string, filtro: FiltroHorario): boolean {
  const hora = new Date(fecha).getHours();
  if (hora >= 6 && hora < 12) return filtro.manana;
  if (hora >= 12 && hora < 18) return filtro.tarde;
  if (hora >= 18 && hora < 24) return filtro.noche;
  return filtro.madrugada; // 00:00 - 06:00
}

export function filtrarReportes(
  reportes: Reporte[],
  sentido?: Sentido,
  filtro: FiltroHorario = FILTRO_HORARIO_POR_DEFECTO
): Reporte[] {
  return reportes
    .filter((r) => (sentido ? r.sentido === sentido : true))
    .filter((r) => enFranjaHoraria(r.timestamp, filtro))
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
}

/**
 * Promedio de minutos entre reportes consecutivos del mismo sentido.
 * Sirve como referencia de frecuencia del colectivo por parada.
 */
export function promedioMinutosEntreReportes(
  sentido?: Sentido,
  filtro: FiltroHorario = FILTRO_HORARIO_POR_DEFECTO
): number | null {
  const reportes = filtrarReportes(obtenerReportes(), sentido, filtro);
  if (reportes.length < 2) return null;

  const diferencias: number[] = [];
  for (let i = 0; i < reportes.length - 1; i++) {
    const t1 = new Date(reportes[i].timestamp).getTime();
    const t2 = new Date(reportes[i + 1].timestamp).getTime();
    const diffMin = Math.abs(t1 - t2) / (1000 * 60);
    if (diffMin > 0 && diffMin < 180) {
      // ignoramos diferencias mayores a 3 horas para no sesgar el promedio
      diferencias.push(diffMin);
    }
  }

  if (diferencias.length === 0) return null;
  const suma = diferencias.reduce((a, b) => a + b, 0);
  return Math.round(suma / diferencias.length);
}

/**
 * Minutos transcurridos desde el último reporte en una parada y sentido dados.
 */
export function minutosDesdeUltimoReporte(
  parada: string,
  sentido: Sentido
): number | null {
  const reportes = filtrarReportes(obtenerReportes(), sentido);
  const ultimo = reportes.find(
    (r) => r.parada.toLowerCase() === parada.toLowerCase()
  );
  if (!ultimo) return null;
  const diff = Date.now() - new Date(ultimo.timestamp).getTime();
  return Math.round(diff / (1000 * 60));
}

/**
 * Devuelve una estimación textual de llegada basada en el último reporte
 * y el promedio histórico de frecuencia.
 */
export function estimarLlegada(
  parada: string,
  sentido: Sentido
): { minutosDesdeUltimo: number | null; promedioFrecuencia: number | null; estimado: string } {
  const minutosDesdeUltimo = minutosDesdeUltimoReporte(parada, sentido);
  const promedioFrecuencia = promedioMinutosEntreReportes(sentido);

  if (!minutosDesdeUltimo) {
    return {
      minutosDesdeUltimo: null,
      promedioFrecuencia,
      estimado: "No hay reportes recientes en esta parada.",
    };
  }

  const ultimoEstado = obtenerReportes()
    .filter((r) => r.parada.toLowerCase() === parada.toLowerCase() && r.sentido === sentido)
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())[0]?.estado;

  let estimado: string;
  if (ultimoEstado === "Está llegando") {
    estimado = `Lleva ${minutosDesdeUltimo} minutos reportándose "Está llegando". Podría llegar en cualquier momento.`;
  } else if (ultimoEstado === "Estoy arriba") {
    estimado = `El colectivo pasó por esta parada hace ${minutosDesdeUltimo} minutos (alguien viajaba arriba).`;
  } else {
    estimado = `Último reporte: hace ${minutosDesdeUltimo} minutos ("${ultimoEstado}").`;
  }

  if (promedioFrecuencia) {
    estimado += ` Históricamente, los reportes en este sentido se espacian unos ${promedioFrecuencia} minutos en promedio.`;
  }

  return { minutosDesdeUltimo, promedioFrecuencia, estimado };
}
```

### 10. `src/app/colectivo-221/components/ReporteForm.tsx`

```tsx
"use client";

import { useState, useCallback } from "react";
import { Bus, Send, AlertCircle, CheckCircle2 } from "lucide-react";
import {
  agregarReporte,
  obtenerUsuarioIdAnonimo,
} from "@/app/colectivo-221/lib/store";
import type { Sentido, EstadoReporte } from "@/app/colectivo-221/lib/tipos";
import { ESTADOS_REPORTE, SENTIDOS } from "@/app/colectivo-221/lib/tipos";
import { selectClass, buttonPrimary, buttonSecondary } from "@/lib/styles";

interface ReporteFormProps {
  onExito?: () => void;
}

export function ReporteForm({ onExito }: ReporteFormProps = {}) {
  const [parada, setParada] = useState("");
  const [sentido, setSentido] = useState<Sentido>(SENTIDOS[0].value);
  const [estado, setEstado] = useState<EstadoReporte>(ESTADOS_REPORTE[0].value);
  const [enviando, setEnviando] = useState(false);
  const [exito, setExito] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      setEnviando(true);
      setError(null);

      try {
        if (!parada.trim()) {
          setError("Ingresá la parada donde estás.");
          setEnviando(false);
          return;
        }

        agregarReporte({ parada, sentido, estado });
        setExito(true);
        setParada("");
        onExito?.();
      } catch {
        setError("No se pudo guardar el reporte. Intentalo nuevamente.");
      } finally {
        setEnviando(false);
      }
    },
    [parada, sentido, estado, onExito]
  );

  if (exito) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-panel border border-line bg-accent-soft p-6 text-accent-contrast text-center">
        <CheckCircle2 className="h-8 w-8 mx-auto" aria-hidden="true" />
        <h3 className="text-lg font-bold">✅ Reporte enviado</h3>
        <p className="text-sm">
          Gracias por reportar. Tu reporte quedó registrado en este dispositivo.
        </p>
        <button
          onClick={() => setExito(false)}
          className={buttonSecondary}
        >
          Enviar otro reporte
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <label className="block text-sm font-semibold text-ink">
          Parada donde estás
        </label>
        <input
          type="text"
          className="h-10 w-full rounded-control border border-line bg-surface pl-3 pr-9 text-sm font-medium text-ink shadow-sm transition-colors focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
          placeholder="Ej. Plaza San Martín"
          value={parada}
          onChange={(e) => setParada(e.target.value)}
          required
        />
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-2">
          <label className="block text-sm font-semibold text-ink">
            Sentido del colectivo
          </label>
          <select
            className={selectClass}
            value={sentido}
            onChange={(e) => setSentido(e.target.value as Sentido)}
          >
            {SENTIDOS.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-2">
          <label className="block text-sm font-semibold text-ink">
            Estado
          </label>
          <select
            className={selectClass}
            value={estado}
            onChange={(e) => setEstado(e.target.value as EstadoReporte)}
          >
            {ESTADOS_REPORTE.map((e) => (
              <option key={e.value} value={e.value}>
                {e.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {error && (
        <div className="rounded-control border border-warning bg-warning/10 px-4 py-3 text-sm font-medium text-warning flex items-center gap-2">
          <AlertCircle className="h-4 w-4" aria-hidden="true" />
          {error}
        </div>
      )}

      <button
        type="submit"
        disabled={enviando}
        className={buttonPrimary}
      >
        {enviando ? (
          <>
            <Bus className="h-4 w-4 animate-spin" aria-hidden="true" />
            Enviando…
          </>
        ) : (
          <>
            <Send className="h-4 w-4" aria-hidden="true" />
            Enviar reporte
          </>
        )}
      </button>

      <p className="text-xs text-muted">
        Los datos se guardan solo en este navegador (localStorage). No se
        recolectan nombres, teléfonos ni ubicación precisa.
      </p>
    </form>
  );
}
```

### 11. `src/app/colectivo-221/components/TableroLlegadas.tsx`

```tsx
"use client";

import { useState, useCallback, useMemo } from "react";
import { Bus, ArrowRight, Filter } from "lucide-react";
import type { Reporte, Sentido, FiltroHorario } from "@/app/colectivo-221/lib/tipos";
import { FILTRO_HORARIO_POR_DEFECTO } from "@/app/colectivo-221/lib/tipos";
import { obtenerReportes } from "@/app/colectivo-221/lib/store";
import { filtrarReportes, estimarLlegada } from "@/app/colectivo-221/lib/calculos";
import { ParadaCard } from "./ParadaCard";
import { chipClass } from "@/lib/styles";

export function TableroLlegadas() {
  const [sentidoSeleccionado, setSentidoSeleccionado] = useState<Sentido | "todos">("todos");
  const [filtro, setFiltro] = useState<FiltroHorario>(FILTRO_HORARIO_POR_DEFECTO);

  const todosReportes = obtenerReportes();
  const reportesFiltrados = useMemo(() => {
    const sentido = sentidoSeleccionado === "todos" ? undefined : sentidoSeleccionado;
    return filtrarReportes(todosReportes, sentido, filtro);
  }, [todosReportes, sentidoSeleccionado, filtro]);

  // Agrupar por parada y sentido
  const paradasAgrupadas = useMemo(() => {
    const mapa = new Map<string, Reporte[]>();
    for (const reporte of reportesFiltrados) {
      const clave = `${reporte.parada.toLowerCase()}::${reporte.sentido}`;
      const existente = mapa.get(clave) ?? [];
      existente.push(reporte);
      mapa.set(clave, existente);
    }
    return Array.from(mapa.entries()).map(([clave, reportes]) => {
      const [parada, sentido] = clave.split("::") as [string, Sentido];
      return { parada, sentido, reportes };
    });
  }, [reportesFiltrados]);

  const toggleFranja = useCallback(
    (clave: keyof FiltroHorario) => {
      setFiltro((prev) => ({ ...prev, [clave]: !prev[clave] }));
    },
    []
  );

  if (paradasAgrupadas.length === 0) {
    return (
      <div className="rounded-panel border border-line bg-surface p-8 text-center text-muted">
        <Bus className="h-8 w-8 mx-auto mb-3 opacity-40" aria-hidden="true" />
        <p>No hay reportes aún. Sé el primero en reportar una parada.</p>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-2 text-sm font-semibold text-ink">
          <Filter className="h-4 w-4" aria-hidden="true" />
          Sentido:
        </div>
        <div className="flex gap-2 sm:gap-3">
          <button
            onClick={() => setSentidoSeleccionado("todos")}
            className={chipClass}
          >
            Todos
          </button>
          {[
            "Mar del Plata → Santa Clara",
            "Santa Clara → Mar del Plata",
          ].map((s) => (
            <button
              key={s}
              onClick={() => setSentidoSeleccionado(s as Sentido)}
              className={chipClass}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      <div className="flex gap-2 sm:flex-wrap">
        {[
          { clave: "manana", label: "Mañana (6–12)" },
          { clave: "tarde", label: "Tarde (12–18)" },
          { clave: "noche", label: "Noche (18–24)" },
          { clave: "madrugada", label: "Madrugada (0–6)" },
        ].map((f) => (
          <button
            key={f.clave}
            onClick={() => toggleFranja(f.clave as keyof FiltroHorario)}
            className={`inline-flex items-center gap-1.5 rounded-control border border-line bg-surface px-3 py-1.5 text-xs font-semibold text-muted transition-colors ${
              filtro[f.clave as keyof FiltroHorario]
                ? "border-accent bg-accent-soft text-accent-contrast"
                : "hover:border-line-strong hover:bg-surface-muted"
            }`}
          >
            {filtro[f.clave as keyof FiltroHorario] ? (
              <>
                <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" />{" "}
                {f.label} ✓
              </>
            ) : (
              f.label
            )}
          </button>
        ))}
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {paradasAgrupadas.map(({ parada, sentido, reportes }) => {
          const ultimo = reportes[0];
          const { estimado } = estimarLlegada(parada, sentido);
          return (
            <ParadaCard
              key={`${parada}::${sentido}`}
              parada={parada}
              sentido={sentido}
            />
          );
        })}
      </div>

      <p className="text-xs text-muted">
        {paradasAgrupadas.length} parada{paradasAgrupadas.length === 1 ? "" : "s"} con reporte en el filtro seleccionado.
        en el filtro seleccionado.
      </p>
    </div>
  );
}
```

### 12. `src/app/colectivo-221/components/ParadaCard.tsx`

```tsx
"use client";

import { Bus, Clock, CheckCircle2 } from "lucide-react";
import type { EstadoReporte, Sentido } from "@/app/colectivo-221/lib/tipos";
import {
  obtenerReportesPorParadaYSentido,
} from "@/app/colectivo-221/lib/store";
import { estimarLlegada, minutosDesdeUltimoReporte } from "@/app/colectivo-221/lib/calculos";
import { tagClass } from "@/lib/styles";

function iconoPorEstado(estado: EstadoReporte | null) {
  switch (estado) {
    case "Está llegando":
      return <Bus className="h-4 w-4" aria-hidden="true" />;
    case "Estoy arriba":
      return <CheckCircle2 className="h-4 w-4" aria-hidden="true" />;
    case "Recién pasó":
      return <Clock className="h-4 w-4" aria-hidden="true" />;
    default:
      return <Clock className="h-4 w-4" aria-hidden="true" />;
  }
}

function tonoEstado(estado: EstadoReporte | null) {
  switch (estado) {
    case "Está llegando":
      return "border-warning bg-warning/10 text-warning";
    case "Estoy arriba":
      return "border-success bg-success/10 text-success";
    default:
      return "border-line bg-surface-muted text-muted";
  }
}

interface ParadaCardProps {
  parada: string;
  sentido: Sentido;
}

export function ParadaCard({ parada, sentido }: ParadaCardProps) {
  const reportes = obtenerReportesPorParadaYSentido(parada, sentido);
  const ultimo = reportes[0];
  const estado = ultimo?.estado ?? null;
  const minutos = minutosDesdeUltimoReporte(parada, sentido);
  const { estimado } = estimarLlegada(parada, sentido);

  return (
    <article className={tagClass} style={{ padding: "1rem 1.25rem", display: "flex", flexDirection: "column", gap: "0.5rem", background: "var(--surface)", border: "1px solid var(--line)", borderRadius: "var(--radius-card)" }}>
      <div className="flex items-center justify-between gap-2">
        <span className="font-semibold text-ink">{parada}</span>
        <span className={tonoEstado(estado)}>{estado ?? "Sin reportes"}</span>
      </div>

      {estado ? (
        <div className="flex items-center gap-2 text-sm text-muted">
          {iconoPorEstado(estado)}
          <span>
            {minutos === null
              ? "Sin reporte reciente"
              : minutos === 0
              ? "Ahora mismo"
              : `Hace ${minutos} min`}
          </span>
        </div>
      ) : (
        <p className="text-sm text-muted">Sin reportes en esta parada.</p>
      )}

      <p className="text-[0.82rem] leading-relaxed text-muted">{estimado}</p>
    </article>
  );
}
```

---

## Módulos externos no incluidos (declarar supuestos)

Los siguientes imports pertenecen al resto del portfolio y no se adjuntan. No asumas su implementación; mencionalos como dependencias externas si es relevante:

- `@/components/ui/Container`
- `@/components/ui/SectionHead`
- `@/lib/styles` (`selectClass`, `buttonPrimary`, `buttonSecondary`, `chipClass`, `tagClass`)
- `@/lib/site` (`siteConfig`)
- `lucide-react`, `next`, `react`
