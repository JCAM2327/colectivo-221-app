import type { Metadata } from "next";
import Link from "next/link";
import { BusFront, Github, MessageCircleMore } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { FlujoConsulta } from "./FlujoConsulta";
import { siteConfig } from "@/lib/site";

export const metadata: Metadata = {
  title: "Colectivo 221 — Paradas e información de llegada",
  description: "Buscá una parada de la línea 221 entre Mar del Plata y Santa Clara del Mar y consultá la información disponible.",
  alternates: { canonical: "/colectivo-221" },
};

export default function Colectivo221Page() {
  return <main className="min-h-screen bg-[#f5f7f8] pb-10">
    <header className="border-b border-slate-200 bg-white">
      <Container className="flex min-h-[68px] items-center justify-between gap-3">
        <Link href="/colectivo-221" className="flex items-center gap-3" aria-label="Colectivo 221, inicio">
          <span className="grid h-10 w-10 place-items-center rounded-2xl bg-[#087e75] text-white"><BusFront className="h-5 w-5" aria-hidden="true" /></span>
          <span className="leading-tight"><span className="block text-[15px] font-extrabold tracking-tight text-slate-900">Colectivo 221</span><span className="block text-[11px] font-medium text-slate-500">Mar del Plata · Santa Clara del Mar</span></span>
        </Link>
        <nav aria-label="Navegación principal"><a href="#reportar" className="inline-flex min-h-11 items-center gap-2 rounded-xl px-3 text-sm font-semibold text-slate-700 hover:bg-slate-100"><MessageCircleMore className="h-4 w-4" aria-hidden="true" /><span className="hidden sm:inline">Reportar situación</span><span className="sm:hidden">Reportar</span></a></nav>
      </Container>
    </header>
    <Container className="pt-6 sm:pt-9">
      <section className="mb-5 max-w-3xl">
        <p className="mb-2 text-xs font-bold uppercase tracking-[.14em] text-teal-800">Consulta ciudadana · Línea 221</p>
        <h1 className="text-balance text-3xl font-extrabold tracking-[-0.04em] text-slate-950 sm:text-4xl">Encontrá tu parada y consultá lo que sabemos</h1>
        <p className="mt-2 text-sm leading-6 text-slate-600 sm:text-base">Elegí el sentido y buscá por calle o intersección. La información se identifica por su fuente y puede no incluir una estimación de llegada.</p>
      </section>
      <FlujoConsulta />
      <footer className="mt-8 flex flex-col items-center justify-between gap-3 border-t border-slate-200 pt-5 text-xs text-slate-500 sm:flex-row">
        <p>Proyecto ciudadano · Sin GPS en tiempo real ni horarios oficiales cargados</p>
        <Link href={siteConfig.links.github || "#"} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-1.5 font-semibold text-slate-600 hover:text-[#087e75]"><Github className="h-4 w-4" aria-hidden="true" />Código abierto</Link>
      </footer>
    </Container>
  </main>;
}
