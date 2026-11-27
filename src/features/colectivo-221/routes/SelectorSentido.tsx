"use client";

import { Bus } from "lucide-react";
import type { Sentido } from "@/features/colectivo-221/domain/types";
import { SENTIDOS } from "@/features/colectivo-221/domain/types";

interface SelectorSentidoProps {
  sentido: Sentido;
  onCambio: (sentido: Sentido) => void;
}

export function SelectorSentido({ sentido, onCambio }: SelectorSentidoProps) {
  return (
    <div className="rounded-panel border border-line bg-surface p-5 sm:p-6 shadow-card">
      <h3 className="text-sm font-bold text-ink mb-3 flex items-center gap-2">
        <Bus className="h-4 w-4 text-accent" aria-hidden="true" />
        Seleccioná el sentido
      </h3>
      <div className="grid gap-2 sm:grid-cols-2">
        {SENTIDOS.map((s) => (
          <button
            key={s.value}
            type="button"
            aria-pressed={sentido === s.value}
            onClick={() => onCambio(s.value)}
            className={`min-h-12 rounded-control border px-3 py-2 text-left text-sm font-semibold transition-colors ${
              sentido === s.value
                ? "border-accent bg-accent-soft text-accent-contrast"
                : "border-line bg-surface text-ink hover:border-line-strong hover:bg-surface-muted"
            }`}
          >
            {s.label}
          </button>
        ))}
      </div>
      <p className="mt-3 text-[0.8rem] text-muted">
        Elegí el sentido para filtrar las paradas del catálogo.
      </p>
    </div>
  );
}
