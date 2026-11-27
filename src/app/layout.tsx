import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "Colectivo 221 | Llegada estimada",
  description:
    "Aplicación ciudadana de referencia para el recorrido del colectivo 221 entre Mar del Plata y Santa Clara del Mar.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="es-AR">
      <body>{children}</body>
    </html>
  );
}
