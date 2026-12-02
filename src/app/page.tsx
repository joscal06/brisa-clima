import Link from "next/link";
import { Suspense } from "react";
import { CabecerasGrid, CabecerasGridSkeleton } from "@/components/cabeceras-grid";

/**
 * Inicio (Server Component). El encabezado es estático y forma parte del
 * "static shell"; la cuadrícula con datos del clima llega por streaming
 * dentro de <Suspense>, mostrando un skeleton mientras tanto.
 */
export default function HomePage() {
  return (
    <div className="flex flex-col gap-8">
      <section className="flex flex-col gap-4 pt-2 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-2xl">
          <p className="text-sm font-medium text-accent">El Salvador · 14 departamentos</p>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
            ¿Qué tiempo hace hoy en cada cabecera departamental?
          </h1>
          <p className="mt-2 text-muted">
            Temperatura actual, máximas y mínimas, y probabilidad de lluvia. Toca una ciudad para ver su pronóstico
            por hora, los próximos 7 días y la calidad del aire.
          </p>
        </div>
        <div className="flex gap-2">
          <Link
            href="/buscar"
            className="rounded-xl bg-accent px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:opacity-90"
          >
            Buscar un lugar
          </Link>
          <Link
            href="/comparar"
            className="rounded-xl border border-border bg-surface px-4 py-2.5 text-sm font-semibold hover:border-accent"
          >
            Comparar
          </Link>
        </div>
      </section>

      <Suspense fallback={<CabecerasGridSkeleton />}>
        <CabecerasGrid />
      </Suspense>
    </div>
  );
}
