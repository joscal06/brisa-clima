"use client";

import { useCallback, useEffect, useState } from "react";

export interface Favorite {
  /** Identificador estable: slug de cabecera ("san-miguel") o "geo-<id>". */
  key: string;
  name: string;
  detail: string;
  lat: number;
  lon: number;
  href: string;
}

const STORAGE_KEY = "brisa:favoritos";
const CHANGE_EVENT = "brisa:favoritos-cambio";

function read(): Favorite[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? (JSON.parse(raw) as unknown) : [];
    return Array.isArray(parsed) ? (parsed as Favorite[]) : [];
  } catch {
    return [];
  }
}

function write(list: Favorite[]) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  } catch {
    // Almacenamiento bloqueado (modo privado, cuota llena): se ignora.
  }
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

/**
 * Favoritos guardados en localStorage.
 * - useState guarda la lista en memoria.
 * - useEffect la carga después del montaje (localStorage no existe en el
 *   servidor) y escucha cambios de otras pestañas y de otros componentes.
 */
export function useFavorites() {
  const [favorites, setFavorites] = useState<Favorite[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const sync = () => {
      setFavorites(read());
      setReady(true);
    };
    sync();
    window.addEventListener("storage", sync);
    window.addEventListener(CHANGE_EVENT, sync);
    return () => {
      window.removeEventListener("storage", sync);
      window.removeEventListener(CHANGE_EVENT, sync);
    };
  }, []);

  const isFavorite = useCallback((key: string) => favorites.some((f) => f.key === key), [favorites]);

  const toggle = useCallback((fav: Favorite) => {
    const list = read();
    write(list.some((f) => f.key === fav.key) ? list.filter((f) => f.key !== fav.key) : [...list, fav]);
  }, []);

  const remove = useCallback((key: string) => write(read().filter((f) => f.key !== key)), []);

  return { favorites, ready, isFavorite, toggle, remove };
}
