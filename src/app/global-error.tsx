"use client";

import "./globals.css";

/** Último recurso: reemplaza al layout raíz si este falla. Debe incluir <html> y <body>. */
export default function GlobalError({ retry }: { error: unknown; retry: () => void }) {
  return (
    <html lang="es">
      <body className="grid min-h-screen place-items-center p-6 font-sans">
        <div role="alert" className="max-w-md text-center">
          <p className="text-4xl" aria-hidden>🌪️</p>
          <h1 className="mt-2 text-2xl font-semibold">Algo salió muy mal</h1>
          <p className="mt-2 text-muted">La aplicación no pudo cargarse. Intenta de nuevo en unos segundos.</p>
          <button type="button" onClick={() => retry()} className="mt-4 rounded-xl bg-accent px-4 py-2.5 text-sm font-semibold text-white">
            Reintentar
          </button>
        </div>
      </body>
    </html>
  );
}
