"use client";

import Link from "next/link";
import { useFavorites, type Favorite } from "@/lib/use-favorites";
import { useWeather } from "@/lib/use-weather";
import { describeCode, round } from "@/lib/weather";

function FavoriteCard({ fav, onRemove }: { fav: Favorite; onRemove: () => void }) {
  const { data, error, loading, retry } = useWeather(fav.lat, fav.lon);
  const code = data ? describeCode(data.current.weatherCode, data.current.isDay) : null;

  return (
    <li className="flex flex-col gap-3 rounded-2xl border border-border bg-surface p-4 shadow-sm">
      <div className="flex items-start justify-between gap-2">
        <Link href={fav.href} className="min-w-0 hover:text-accent">
          <p className="truncate font-semibold">{fav.name}</p>
          <p className="truncate text-xs text-muted">{fav.detail}</p>
        </Link>
        <button
          type="button"
          onClick={onRemove}
          className="rounded-lg px-2 py-1 text-xs text-muted hover:bg-bad-soft hover:text-bad"
          aria-label={`Quitar ${fav.name} de favoritos`}
        >
          Quitar
        </button>
      </div>

      {loading && (
        <div className="flex items-center gap-3" aria-label="Cargando clima">
          <div className="skeleton size-10" />
          <div className="skeleton h-8 w-20" />
        </div>
      )}

      {error && (
        <div role="alert" className="flex items-center justify-between gap-2 rounded-xl bg-bad-soft p-2 text-sm text-bad">
          <span className="truncate">{error}</span>
          <button type="button" onClick={retry} className="shrink-0 font-semibold underline">
            Reintentar
          </button>
        </div>
      )}

      {data && code && (
        <Link href={fav.href} className="flex items-center justify-between gap-3">
          <span className="text-4xl" role="img" aria-label={code.label}>{code.icon}</span>
          <div className="text-right">
            <p className="text-3xl font-semibold tabular-nums">{round(data.current.temperature)}°</p>
            <p className="text-xs text-muted tabular-nums">
              ↑{round(data.today.max)}° ↓{round(data.today.min)}° · 💧{data.today.precipitationProbability}%
            </p>
          </div>
        </Link>
      )}
    </li>
  );
}

export function FavoritesList() {
  const { favorites, ready, remove } = useFavorites();

  if (!ready) {
    return (
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3" role="status" aria-label="Cargando favoritos">
        {Array.from({ length: 3 }, (_, i) => (
          <div key={i} className="skeleton h-32" />
        ))}
      </div>
    );
  }

  if (favorites.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-border p-8 text-center">
        <p className="text-4xl" aria-hidden>☆</p>
        <p className="mt-2 font-semibold">Todavía no tienes favoritos</p>
        <p className="mt-1 text-sm text-muted">
          Abre una ciudad y pulsa «Guardar en favoritos» para verla aquí.
        </p>
        <div className="mt-4 flex justify-center gap-2">
          <Link href="/" className="rounded-xl bg-accent px-4 py-2 text-sm font-semibold text-white">Ver cabeceras</Link>
          <Link href="/buscar" className="rounded-xl border border-border bg-surface px-4 py-2 text-sm font-semibold">Buscar</Link>
        </div>
      </div>
    );
  }

  return (
    <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {favorites.map((f) => (
        <FavoriteCard key={f.key} fav={f} onRemove={() => remove(f.key)} />
      ))}
    </ul>
  );
}
