import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Página no encontrada" };

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-lg flex-col items-center gap-4 py-10 text-center">
      <p className="text-6xl font-semibold text-accent">404</p>
      <h1 className="text-2xl font-semibold">Este lugar no aparece en el mapa</h1>
      <p className="text-muted">La ciudad o la página que buscas no existe. Prueba con el buscador o vuelve al inicio.</p>
      <div className="flex gap-2">
        <Link href="/buscar" className="rounded-xl bg-accent px-4 py-2.5 text-sm font-semibold text-white">
          Buscar un lugar
        </Link>
        <Link href="/" className="rounded-xl border border-border px-4 py-2.5 text-sm font-semibold hover:border-accent">
          Inicio
        </Link>
      </div>
    </div>
  );
}
