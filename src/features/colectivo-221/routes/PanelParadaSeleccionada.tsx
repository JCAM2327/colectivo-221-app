"use client";

import { BusFront, MapPin } from "lucide-react";
import type { Parada } from "@/features/colectivo-221/domain/types";

export function PanelParadaSeleccionada({ parada }: { parada: Parada | null }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
      {parada ? (
        <div className="flex items-start gap-3">
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-white text-[#087e75] ring-1 ring-slate-200"><MapPin className="h-4 w-4" aria-hidden="true" /></span>
          <div className="min-w-0">
            <p className="text-[10px] font-bold uppercase tracking-[.12em] text-slate-500">Parada seleccionada · {parada.orden}°</p>
            <p className="mt-1 text-sm font-bold text-slate-900">{parada.nombre}</p>
            <p className="mt-1 text-xs text-slate-500">Sin datos de llegada en tiempo real. {parada.validadaCampo ? "Validada en campo." : "Pendiente de validación en campo."}</p>
          </div>
        </div>
      ) : (
        <div className="flex items-center gap-3 text-slate-500">
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-white text-[#087e75] ring-1 ring-slate-200"><BusFront className="h-4 w-4" aria-hidden="true" /></span>
          <p className="text-xs leading-5">Elegí una parada de la lista para ver su información.</p>
        </div>
      )}
    </div>
  );
}
