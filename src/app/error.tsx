"use client"; // Los error boundaries deben ser Client Components.

import Link from "next/link";
import { useEffect } from "react";

/**
 * Error UI de la aplicación: captura excepciones de cualquier página
 * (por ejemplo, si Open-Meteo no responde). `retry()` vuelve a pedir los
 * datos y a renderizar el segmento.
 */
export default function ErrorPage({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error("[Brisa] Error capturado por error.tsx:", error);
  }, [error]);

  const digest = error instanceof Error && "digest" in error ? String(error.digest) : null;

  return (
    <div role="alert" className="mx-auto flex max-w-lg flex-col items-center gap-4 rounded-3xl border border-bad bg-surface p-8 text-center shadow-sm">
      <span className="grid size-14 place-items-center rounded-full bg-bad-soft text-3xl" aria-hidden>
        ⛈️
      </span>
      <h1 className="text-2xl font-semibold">Se nubló la conexión</h1>
      <p className="text-muted">
        No pudimos cargar esta información del clima. Puede ser un problema temporal del servicio de Open-Meteo o de
        tu conexión.
      </p>
      {digest && <p className="font-mono text-xs text-muted">Código: {digest}</p>}
      <div className="flex flex-wrap justify-center gap-2">
        <button type="button" onClick={() => retry()} className="rounded-xl bg-accent px-4 py-2.5 text-sm font-semibold text-white">
          Reintentar
        </button>
        <Link href="/" className="rounded-xl border border-border px-4 py-2.5 text-sm font-semibold hover:border-accent">
          Volver al inicio
        </Link>
      </div>
    </div>
  );
}
