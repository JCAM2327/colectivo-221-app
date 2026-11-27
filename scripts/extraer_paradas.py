"""Extrae el catálogo de paradas de la línea 221 desde el PDF de Moovit.

Uso (Python 3.12 del sistema, que trae pypdf instalado):

    C:\\Users\\alayo\\AppData\\Local\\Programs\\Python\\Python312\\python.exe scripts/extraer_paradas.py

Genera `src/app/colectivo-221/core/datos/paradas.ts` con las 6 variantes de
tramo del PDF (3 variantes x 2 sentidos) tipadas como `Parada[]`.

Por qué no basta con extraer texto plano:
    El PDF corta las líneas por ancho de columna, y un corte de línea es
    indistinguible de una parada nueva si solo miramos el texto. Por eso se
    leen las coordenadas de cada fragmento con `pypdf`:
      - dy ~ 34pt entre fragmentos  -> parada nueva
      - dy ~ 18pt                    -> continuación de la misma parada (merge)
      - dy ~  0pt                    -> mismo renglón partido en dos runs
      - x = 44 (encabezado de sección) vs x = 48 (paradas)

Validación: cada sección se compara contra el conteo "N paradas" que declara
el propio PDF. Si no coincide exacto, el script falla en vez de guardar datos
silenciosamente rotos.
"""

from __future__ import annotations

import re
import sys
from pathlib import Path

from pypdf import PdfReader

RAIZ = Path(__file__).resolve().parents[1]
PDF = RAIZ / "src" / "app" / "colectivo-221" / "assets" / "img" / "paradas.pdf"
SALIDA = RAIZ / "src" / "app" / "colectivo-221" / "core" / "datos" / "paradas.ts"

# Ancho de la caja de texto del PDF: encabezados en x=44, paradas en x=48.
X_MIN, X_MAX = 40, 100
# Un fragmento sigue al anterior si el salto vertical es de un renglón (18-19pt).
# Una parada nueva deja ~34pt de separación. El umbral va en el medio.
DY_MERGE_MAX = 24

# Ruido del PDF (horarios, pie de página, textos legales de Moovit).
RUIDO = [
    r"^VER HORARIO",
    r"^Horario de",
    r"^Horario y ruta",
    r"^Informaci",
    r"^Direcci",
    r"^Resumen de la l",
    r"^Paradas: \d+$",
    r"^Duraci",
    r"^\d+ paradas",
    r"^Paradas:$",
    r"^Usa la aplicaci",
    r"^Usa La App$",
    r"^Usa la app",
    r"^para ver los horarios",
    r"^para todo el transporte",
    r"\d{4} Moovit",
    r"^\d+$",
    r"^\d+ min$",
    r"^\d{2}:\d{2}",
    r"^Sin Servicio$",
    r"^(lunes|martes|mi.rcoles|jueves|viernes|s.bado|domingo)$",
    r"^L[i]nea 221$",
    r"^Playa Serena - Santa Clara del Mar$",
    r"^(\d+) a \(",
    r"^Autob",
    r"^La l[i]nea 221 .* tiene \d+ rutas",
    r"^regulares son:$",
    r"^rutas\. Sus horas",
    r"221 de autob",
    r"^App$",
    r"^Horario y mapa",
]
RUIDO_RX = [re.compile(p) for p in RUIDO]

SENTIDO_NORTE = "Mar del Plata → Santa Clara"
SENTIDO_SUR = "Santa Clara → Mar del Plata"

VARIANTES = {
    "MCo": "MCo",
    "SC": "SC",
    "MCh": "MCh",
}


def _es_ruido(texto: str, destino: str) -> bool:
    """Descarta todo lo que no sea nombre de parada."""
    if not texto.strip():
        return True
    # El nombre del destino aparece suelto en el bloque de "Dirección:".
    if texto.strip() == destino:
        return True
    return any(rx.search(texto) for rx in RUIDO_RX)


def _fragmentos(reader: PdfReader) -> list[tuple[int, str]]:
    """Une los fragmentos de texto de cada página en renglones.

    Devuelve pares (pagina, texto) en orden de lectura de arriba hacia abajo.
    """
    renglones: list[tuple[int, str]] = []
    for n_pagina, pagina in enumerate(reader.pages):
        runs: list[tuple[float, float, str]] = []

        def visor(texto, _cm, tm, _fd, _fs, _acum=runs):
            if texto.strip() and X_MIN <= tm[4] <= X_MAX:
                _acum.append((round(tm[4], 1), round(tm[5], 1), texto.strip()))

        pagina.extract_text(visitor_text=visor)
        # En este PDF la coordenada y crece hacia abajo dentro de cada página.
        runs.sort(key=lambda r: (r[1], r[0]))

        actual: dict | None = None
        for x, y, texto in runs:
            if actual and x == actual["x"] and (y - actual["y"]) <= DY_MERGE_MAX:
                actual["texto"] += " " + texto
                actual["y"] = y
                continue
            if actual:
                renglones.append((n_pagina, actual["texto"]))
            actual = {"x": x, "y": y, "texto": texto}
        if actual:
            renglones.append((n_pagina, actual["texto"]))
    return renglones


def _secciones(renglones: list[tuple[int, str]]) -> list[dict]:
    """Corta por 'Sentido: <etiqueta>' y limpia el ruido de cada sección."""
    cortes = [i for i, (_, t) in enumerate(renglones) if t.startswith("Sentido: ")]
    if not cortes:
        raise SystemExit("No se encontraron secciones 'Sentido:' en el PDF.")

    secciones: list[dict] = []
    for n, inicio in enumerate(cortes):
        fin = cortes[n + 1] if n + 1 < len(cortes) else len(renglones)
        etiqueta = renglones[inicio][1][len("Sentido: "):].strip()

        declaradas = None
        for _, texto in renglones[inicio + 1:min(inicio + 5, fin)]:
            m = re.match(r"^(\d+) paradas", texto)
            if m:
                declaradas = int(m.group(1))
                break
        if declaradas is None:
            raise SystemExit(f"No se encontró el conteo de paradas en {etiqueta!r}")

        # Prefijo entre paréntesis: (MCo), (SC), (MCh).
        m_var = re.match(r"^\((\w+)\)", etiqueta)
        variante = VARIANTES.get(m_var.group(1) if m_var else "")
        if not variante:
            raise SystemExit(f"Variante desconocida en {etiqueta!r}")

        # El destino del recorrido es lo que sigue al prefijo. "Playa Serena"
        # es el extremo sur (barrio de Mar del Plata): ese sentido viaja hacia
        # el sur. Los demás destinos (Santa Clara, Mar de Cobo, Mar Chiquita)
        # están al norte de Mar del Plata, sobre la RP11.
        destino = etiqueta.split(")", 1)[1].strip()
        sentido = SENTIDO_SUR if destino == "Playa Serena" else SENTIDO_NORTE

        cuerpo = [
            t
            for _, t in renglones[inicio + 1:fin]
            if not _es_ruido(t, etiqueta)
        ]
        if len(cuerpo) != declaradas:
            raise SystemExit(
                f"{etiqueta}: el PDF declara {declaradas} paradas y se extrajeron "
                f"{len(cuerpo)}. No se escribe la salida."
            )

        secciones.append(
            {
                "etiqueta": etiqueta,
                "variante": variante,
                "sentido": sentido,
                "declaradas": declaradas,
                "paradas": cuerpo,
            }
        )
    return secciones


def _render(secciones: list[dict]) -> str:
    lineas = [
        "// Archivo GENERADO por scripts/extraer_paradas.py — no editar a mano.",
        "// Fuente: PDF de Moovit (terceros), no es información oficial de la línea.",
        "// Los conteos fueron validados contra el \"N paradas\" que declara el propio PDF.",
        'import type { Parada } from "../types";',
        "",
        'export const FUENTE_PARADAS = "Moovit (PDF de horarios y mapa, línea 221)";',
        "",
        "export const PARADAS_221: Parada[] = [",
    ]
    for sec in secciones:
        dir_codigo = "ida" if sec["sentido"] == SENTIDO_NORTE else "vuelta"
        lineas.append(f"  // {sec['etiqueta']} — {sec['declaradas']} paradas")
        for orden, nombre in enumerate(sec["paradas"], start=1):
            parada = {
                "id": f"{sec['variante'].lower()}-{dir_codigo}-{orden:03d}",
                "nombre": nombre,
                "sentido": sec["sentido"],
                "orden": orden,
                "variante": sec["variante"],
                "validadaCampo": False,
            }
            campos = ", ".join(f"{k}: {_ts(v)}" for k, v in parada.items())
            lineas.append(f"  {{ {campos} }},")
        lineas.append("")
    lineas.append("];")
    lineas.append("")
    return "\n".join(lineas)


def _ts(valor) -> str:
    if isinstance(valor, bool):
        return "true" if valor else "false"
    if isinstance(valor, int):
        return str(valor)
    return '"' + str(valor).replace('"', '\\"') + '"'


def main() -> int:
    if not PDF.exists():
        raise SystemExit(f"No existe el PDF: {PDF}")
    reader = PdfReader(str(PDF))
    secciones = _secciones(_fragmentos(reader))
    total = sum(s["declaradas"] for s in secciones)
    SALIDA.parent.mkdir(parents=True, exist_ok=True)
    SALIDA.write_text(_render(secciones), encoding="utf-8")
    for sec in secciones:
        print(f"  {sec['etiqueta']:30s} {sec['declaradas']:4d} paradas  [{sec['sentido']}]")
    print(f"OK: {total} paradas en {len(secciones)} tramos -> {SALIDA.relative_to(RAIZ)}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
