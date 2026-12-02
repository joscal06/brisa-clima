"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useId, useState } from "react";
import type { ApiResult, Place } from "@/lib/types";

type Scope = "SV" | "*";
type Result = { key: string; places?: Place[]; error?: string };

const SUGERENCIAS: Record<Scope, string[]> = {
  SV: ["Suchitoto", "Juayúa", "Perquín", "La Palma", "Apaneca", "Alegría"],
  "*": ["Tegucigalpa", "Antigua Guatemala", "Madrid", "Ciudad de México", "Tokio"],
};

/**
 * Buscador con "debounce": espera 400 ms después de la última tecla antes
 * de llamar a /api/buscar, cancela la petición anterior con AbortController
 * y refleja la búsqueda en la URL (?q=) para poder compartirla.
 */
export function SearchBox() {
  const initial = useSearchParams();
  const inputId = useId();
  const [query, setQuery] = useState(initial.get("q") ?? "");
  const [scope, setScope] = useState<Scope>(initial.get("pais") === "*" ? "*" : "SV");
  const [debounced, setDebounced] = useState(query.trim());
  const [result, setResult] = useState<Result>({ key: "" });

  // 1) Debounce del texto escrito.
  useEffect(() => {
    const t = setTimeout(() => setDebounced(query.trim()), 400);
    return () => clearTimeout(t);
  }, [query]);

  const requestKey = debounced.length >= 2 ? `${scope}|${debounced.toLowerCase()}` : "";

  // 2) Petición al Route Handler cuando cambia el texto (ya estabilizado) o el ámbito.
  useEffect(() => {
    const params = new URLSearchParams();
    if (debounced) params.set("q", debounced);
    if (scope === "*") params.set("pais", "*");
    const qs = params.toString();
    window.history.replaceState(null, "", qs ? `?${qs}` : window.location.pathname);

    if (!requestKey) return;
    const controller = new AbortController();
    fetch(`/api/buscar?q=${encodeURIComponent(debounced)}&pais=${encodeURIComponent(scope)}`, {
      signal: controller.signal,
    })
      .then(async (res) => {
        const body = (await res.json()) as ApiResult<Place[]>;
        setResult(body.ok ? { key: requestKey, places: body.data } : { key: requestKey, error: body.error });
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setResult({ key: requestKey, error: "No se pudo conectar con el servidor. Revisa tu conexión." });
        }
      });
    return () => controller.abort();
  }, [requestKey, debounced, scope]);

  const typing = query.trim() !== debounced;
  const current = result.key === requestKey ? result : undefined;
  const loading = Boolean(requestKey) && (!current || typing);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-3 rounded-2xl border border-border bg-surface p-3 shadow-sm sm:flex-row sm:items-center">
        <label htmlFor={inputId} className="sr-only">
          Nombre del lugar
        </label>
        <div className="flex flex-1 items-center gap-2 rounded-xl bg-surface-muted px-3 ring-accent focus-within:ring-2">
          <span aria-hidden className="text-muted">⌕</span>
          <input
            id={inputId}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={scope === "SV" ? "Ej.: Suchitoto, Juayúa, Perquín…" : "Ej.: Tegucigalpa, Madrid…"}
            autoComplete="off"
            autoFocus
            maxLength={80}
            className="h-12 w-full bg-transparent outline-none placeholder:text-muted"
          />
          {loading && (
            <span className="size-4 animate-spin rounded-full border-2 border-accent border-t-transparent" aria-hidden />
          )}
        </div>
        <div className="flex rounded-xl bg-surface-muted p-1 text-sm" role="radiogroup" aria-label="Dónde buscar">
          {(["SV", "*"] as Scope[]).map((s) => (
            <button
              key={s}
              type="button"
              role="radio"
              aria-checked={scope === s}
              onClick={() => setScope(s)}
              className={`flex-1 rounded-lg px-3 py-2 font-medium whitespace-nowrap ${
                scope === s ? "bg-surface text-accent shadow-sm" : "text-muted hover:text-text"
              }`}
            >
              {s === "SV" ? "El Salvador" : "Todo el mundo"}
            </button>
          ))}
        </div>
      </div>

      <div aria-live="polite">
        {!requestKey && (
          <div className="rounded-2xl border border-dashed border-border p-6 text-center">
            <p className="text-muted">Escribe al menos 2 letras o prueba con:</p>
            <div className="mt-3 flex flex-wrap justify-center gap-2">
              {SUGERENCIAS[scope].map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setQuery(s)}
                  className="rounded-full border border-border bg-surface px-3 py-1.5 text-sm hover:border-accent hover:text-accent"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        {loading && (
          <ul className="flex flex-col gap-2" aria-label="Buscando…">
            {Array.from({ length: 4 }, (_, i) => (
              <li key={i} className="skeleton h-16" />
            ))}
          </ul>
        )}

        {!loading && current?.error && (
          <div role="alert" className="rounded-2xl border border-bad bg-bad-soft p-4 text-bad">
            <p className="font-semibold">No pudimos completar la búsqueda</p>
            <p className="text-sm">{current.error}</p>
          </div>
        )}

        {!loading && current?.places && current.places.length === 0 && (
          <div className="rounded-2xl border border-border bg-surface p-6 text-center text-muted">
            No encontramos lugares llamados «{debounced}».
            {scope === "SV" && (
              <button type="button" className="ml-1 font-semibold text-accent underline" onClick={() => setScope("*")}>
                Buscar en todo el mundo
              </button>
            )}
          </div>
        )}

        {!loading && current?.places && current.places.length > 0 && (
          <ul className="flex flex-col gap-2">
            {current.places.map((p) => (
              <li key={p.id}>
                <Link
                  href={`/lugar/${p.id}`}
                  className="flex items-center justify-between gap-3 rounded-2xl border border-border bg-surface p-4 hover:border-accent"
                >
                  <div className="min-w-0">
                    <p className="truncate font-semibold">{p.name}</p>
                    <p className="truncate text-sm text-muted">
                      {[p.admin1, p.country].filter(Boolean).join(", ")}
                      {p.elevation !== undefined && ` · ${Math.round(p.elevation)} m s. n. m.`}
                    </p>
                  </div>
                  <span aria-hidden className="text-accent">→</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
