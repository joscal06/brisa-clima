"use client";

import { useFavorites, type Favorite } from "@/lib/use-favorites";

/** Botón para guardar/quitar un lugar de favoritos (Client Component dentro de una página de servidor). */
export function FavoriteButton({ favorite }: { favorite: Favorite }) {
  const { ready, isFavorite, toggle } = useFavorites();
  const active = ready && isFavorite(favorite.key);

  return (
    <button
      type="button"
      onClick={() => toggle(favorite)}
      disabled={!ready}
      aria-pressed={active}
      className={`inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-sm font-semibold transition disabled:opacity-50 ${
        active
          ? "border-warm bg-warm-soft text-warm"
          : "border-border bg-surface text-text hover:border-warm hover:text-warm"
      }`}
    >
      <span aria-hidden>{active ? "★" : "☆"}</span>
      {active ? "En favoritos" : "Guardar en favoritos"}
    </button>
  );
}
