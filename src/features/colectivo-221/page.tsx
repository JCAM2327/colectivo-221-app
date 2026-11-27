import type { Metadata } from "next";
import Link from "next/link";
import { ArrowDown, BusFront, Github, MapPinned, MessageCircleMore, Clock3 } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { ReporteForm } from "./reports/ReporteForm";
import { TableroLlegadas } from "./arrivals/TableroLlegadas";
import { ConsultaHorarios } from "./schedules/ConsultaHorarios";
import { VistaRecorrido } from "./routes/VistaRecorrido";
import { siteConfig } from "@/lib/site";

export const metadata: Metadata = {
  title: "Colectivo 221 — Llegadas y recorrido",
  description:
    "Consultá el recorrido, horarios y estimaciones ciudadanas de la línea 221 entre Mar del Plata y Santa Clara del Mar.",
  alternates: { canonical: "/colectivo-221" },
};

const accesos = [
  { href: "#recorrido", icon: MapPinned, label: "Recorrido" },
  { href: "#llegadas", icon: Clock3, label: "Llegadas" },
  { href: "#reportar", icon: MessageCircleMore, label: "Reportar" },
];

export default function Colectivo221Page() {
  return (
    <main className="min-h-screen bg-[#f5f7f8] pb-12">
      <header className="border-b border-slate-200/80 bg-white">
        <Container className="flex h-[68px] items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-3" aria-label="Colectivo 221, inicio">
            <span className="grid h-10 w-10 place-items-center rounded-2xl bg-[#087e75] text-white shadow-sm">
              <BusFront className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="leading-tight">
              <span className="block text-[15px] font-extrabold tracking-tight text-slate-900">Colectivo 221</span>
              <span className="block text-[11px] font-medium text-slate-500">Mar del Plata · Santa Clara</span>
            </span>
          </Link>
          <nav className="hidden items-center gap-1 sm:flex" aria-label="Accesos rápidos">
            {accesos.map(({ href, icon: Icon, label }) => (
              <a key={href} href={href} className="inline-flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-100 hover:text-slate-950">
                <Icon className="h-4 w-4" aria-hidden="true" />{label}
              </a>
            ))}
          </nav>
          <span className="rounded-full bg-amber-50 px-3 py-1.5 text-[11px] font-bold text-amber-800 ring-1 ring-amber-200">Proyecto ciudadano</span>
        </Container>
      </header>

      <Container className="pt-7 sm:pt-10">
        <section className="mb-6 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-800 ring-1 ring-emerald-100">
              <span className="h-2 w-2 rounded-full bg-emerald-500" /> Línea 221 · Costa Azul
            </div>
            <h1 className="text-balance text-3xl font-extrabold tracking-[-0.04em] text-slate-950 sm:text-[2.65rem]">¿Cuándo llega el 221?</h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600 sm:text-base">Consultá el recorrido, buscá tu parada y ayudá a otros pasajeros con un reporte.</p>
          </div>
          <a href="#recorrido" className="inline-flex w-fit items-center gap-2 rounded-xl bg-[#087e75] px-4 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#06665f]">
            Ver recorrido <ArrowDown className="h-4 w-4" aria-hidden="true" />
          </a>
        </section>

        <div id="recorrido"><VistaRecorrido /></div>

        <section id="llegadas" className="mt-7 scroll-mt-6 rounded-3xl border border-slate-200 bg-white p-5 shadow-[0_8px_28px_rgba(15,23,42,.045)] sm:p-7">
          <div className="mb-5 flex items-start gap-3">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-teal-50 text-[#087e75]"><Clock3 className="h-5 w-5" aria-hidden="true" /></span>
            <div><h2 className="text-lg font-extrabold tracking-tight text-slate-950">Llegadas compartidas</h2><p className="mt-1 text-sm text-slate-500">Estimaciones según reportes recientes de pasajeros.</p></div>
          </div>
          <TableroLlegadas />
        </section>

        <div className="mt-7 grid gap-7 lg:grid-cols-2">
          <section id="reportar" className="scroll-mt-6 rounded-3xl border border-slate-200 bg-white p-5 shadow-[0_8px_28px_rgba(15,23,42,.045)] sm:p-7">
            <div className="mb-5 flex items-start gap-3">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-teal-50 text-[#087e75]"><MessageCircleMore className="h-5 w-5" aria-hidden="true" /></span>
              <div><h2 className="text-lg font-extrabold tracking-tight text-slate-950">¿Lo viste pasar?</h2><p className="mt-1 text-sm text-slate-500">Compartí el estado del colectivo en tu parada.</p></div>
            </div>
            <ReporteForm />
          </section>
          <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-[0_8px_28px_rgba(15,23,42,.045)] sm:p-7">
            <div className="mb-5 flex items-start gap-3">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-teal-50 text-[#087e75]"><Clock3 className="h-5 w-5" aria-hidden="true" /></span>
              <div><h2 className="text-lg font-extrabold tracking-tight text-slate-950">Horarios de referencia</h2><p className="mt-1 text-sm text-slate-500">Buscá por sentido, tipo de día y parada.</p></div>
            </div>
            <ConsultaHorarios />
          </section>
        </div>

        <footer className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-slate-200 pt-6 text-xs text-slate-500 sm:flex-row">
          <p>Estimaciones comunitarias · Sin GPS en tiempo real</p>
          <Link href={siteConfig.links.github || "#"} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 font-semibold text-slate-600 hover:text-[#087e75]"><Github className="h-4 w-4" aria-hidden="true" /> Código abierto</Link>
        </footer>
      </Container>
    </main>
  );
}
