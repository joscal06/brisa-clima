import type { Metadata } from "next";
import { Suspense } from "react";
import { SearchBox } from "@/components/search-box";

export const metadata: Metadata = {
  title: "Buscar un lugar",
  description: "Busca cualquier municipio, playa o ciudad de El Salvador o del mundo y consulta su clima.",
};

/**
 * Página de servidor que monta el buscador (Client Component). El buscador
 * lee ?q= con useSearchParams, por eso va dentro de <Suspense>.
 */
export default function BuscarPage() {
  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6">
      <header>
        <h1 className="text-3xl font-semibold tracking-tight">Buscar un lugar</h1>
        <p className="mt-1 text-muted">
          Escribe el nombre de un municipio, cantón o ciudad. Los resultados vienen de la geocodificación de
          Open-Meteo a través de nuestra ruta <code className="rounded bg-surface-muted px-1 text-sm">/api/buscar</code>.
        </p>
      </header>
      <Suspense fallback={<div className="skeleton h-14 w-full" />}>
        <SearchBox />
      </Suspense>
    </div>
  );
}
