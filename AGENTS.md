# AGENTS.md

Repo de **Colectivo 221**: estimación de llegada del colectivo línea 221 (Mar del Plata ↔ Santa Clara) con reportes ciudadanos. Contiene dos implementaciones en el mismo repo.

## Estructura

- `app.py` + `requirements.txt` — MVP **Streamlit** (corre standalone).
- `src/app/colectivo-221/` — módulo **Next.js App Router** (`page.tsx`, `components/`, `core/`, `services/`, `assets/`). No es un proyecto Next.js ejecutable por sí solo.
- `EVALUACION_TECNICA.md`, `prompt-code-review.md` — docs de evaluación/review; no son código.
- Sin `package.json`, sin lint, sin tests, sin CI. El único typecheck/build es el del portfolio hermano (ver abajo).

## Comandos

- Streamlit (este repo es la fuente de verdad): `.venv/Scripts/python.exe -m streamlit run app.py` → `http://localhost:8501`.
- En este entorno **no hay `python` ni `streamlit` en el PATH**. Python 3.12 vive en `C:\Users\alayo\AppData\Local\Programs\Python\Python312\python.exe`. Si falta `.venv`: crearlo con ese Python y `pip install -r requirements.txt` (streamlit).
- El `.venv` está gitignoreado; no asumir que existe en un clone fresco.

## El módulo Next.js solo corre dentro del portfolio hermano

- Los imports `@/lib/styles`, `@/lib/site`, `@/components/ui/Container|SectionHead` y el alias `@/*` → `src/*` resuelven **solo** en `../` (portfolio-multidisciplinario). Este repo no tiene `tsconfig.json`, `layout.tsx` ni `globals.css` raíz.
- Para verlo en local: copiar `src/app/colectivo-221/` a `../src/app/colectivo-221/` y correr `npm run dev` desde `../` → `http://localhost:3000/colectivo-221`.
- Verificación (corrida el 2026-11-23): copiar el módulo al portfolio y `npm run typecheck` + `npm run build` desde `../`. No existe typecheck propio en este repo.
- Antes de tocar código que se copie al portfolio, leer `../AGENTS.md` (copy en primera persona, tuteo; comandos `npm run typecheck` / `npm run build`).

## Gotchas (verificados)

- **`page.tsx` es server component**: no pasarle handlers a `ReporteForm` (client component) — `next build` falla con "Event handlers cannot be passed to Client Component props". El prop `onExito` quedó sin usar en `page.tsx`.
- **Una sola capa de dominio**: `core/` + `services/` (la vieja `lib/` fue eliminada el 2026-11-23). Los componentes importan de `@/app/colectivo-221/services/...` o `core/types`; `@/lib/styles` es el único import externo al módulo.
- **`.gitignore` arreglado**: la línea ahora es `/lib/` (solo raíz); antes `lib/` tapaba `src/app/colectivo-221/lib/` y rompía clones frescos.
- Estilos compartidos del módulo salen de `@/lib/styles` del portfolio (`buttonPrimary`, `buttonSecondary`, `selectClass`, `chipClass`, `tagClass`); no duplicarlos dentro del módulo.
- Imports mezclados: componentes usan alias `@/app/colectivo-221/...` y también relativos `../core/...`. Mantener el estilo del archivo al editar.

## Git

- Rama `main`, remoto `https://github.com/JCAM2327/colectivo-221-app.git`.
- Commits en inglés, imperativo (`Add Streamlit app for citizen reporting`). No pushear sin que el usuario lo pida.
