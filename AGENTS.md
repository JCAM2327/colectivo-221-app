# AGENTS.md

Repo de **Colectivo 221**: estimación de llegada del colectivo línea 221 (Mar del Plata ↔ Santa Clara) con reportes ciudadanos. Contiene dos implementaciones en el mismo repo.

## Estructura

- `app.py` + `requirements.txt` — MVP **Streamlit** (corre standalone).
- `src/app/` — rutas y configuración del **Next.js App Router**. `/colectivo-221` delega a la feature.
- `src/features/colectivo-221/` — funcionalidad del colectivo, agrupada en `reports/`, `arrivals/`, `schedules/`, `routes/`, `maps/`, `domain/`, `services/` y `assets/`.
- `src/components/ui/` y `src/lib/` — componentes y utilidades compartidos.
- `EVALUACION_TECNICA.md`, `prompt-code-review.md` — docs de evaluación/review; no son código.
- `package.json`, `package-lock.json`, `tsconfig.json` y configuración Next.js propios. No hay lint, tests ni CI.

## Comandos

- Streamlit (este repo es la fuente de verdad): `.venv/Scripts/python.exe -m streamlit run app.py` → `http://localhost:8501`.
- Next.js: `npm install`, `npm run dev` → `http://localhost:3000/colectivo-221`.
- Verificación Next.js: `npx tsc --noEmit` y `npm run build` desde la raíz.
- En este entorno **no hay `python` ni `streamlit` en el PATH**. Python 3.12 vive en `C:\Users\alayo\AppData\Local\Programs\Python\Python312\python.exe`. Si falta `.venv`: crearlo con ese Python y `pip install -r requirements.txt` (streamlit).
- El `.venv` está gitignoreado; no asumir que existe en un clone fresco.

## Gotchas (verificados)

- **`page.tsx` es server component**: no pasarle handlers a `ReporteForm` (client component) — `next build` falla con "Event handlers cannot be passed to Client Component props". El prop `onExito` quedó sin usar en `page.tsx`.
- **La feature no vive en `src/app/`**: las rutas Next.js importan desde `@/features/colectivo-221/...`; `domain/` contiene tipos, datos, cálculos y persistencia, y `services/` expone casos de uso.
- **`.gitignore`**: conservar `/lib/` anclado a la raíz para no ocultar `src/lib/`.
- Estilos compartidos del módulo salen de `src/lib/styles.ts` (`buttonPrimary`, `buttonSecondary`, `selectClass`, `chipClass`, `tagClass`); mantenerlos centralizados.
- Leaflet se importa solo desde `maps/SeccionMapa.tsx` mediante `next/dynamic` con `ssr: false`; no importar el mapa desde una ruta server.
- `localStorage` se consulta dentro de funciones protegidas por `typeof window !== "undefined"`; la UI que lo usa debe ser client component.
- Estilos compartidos del módulo salen de `src/lib/styles.ts` (`buttonPrimary`, `buttonSecondary`, `selectClass`, `chipClass`, `tagClass`); mantenerlos centralizados.

## Git

- Rama `main`, remoto `https://github.com/JCAM2327/colectivo-221-app.git`.
- Commits en inglés, imperativo (`Add Streamlit app for citizen reporting`). No pushear sin que el usuario lo pida.
