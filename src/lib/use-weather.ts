"use client";

import { useEffect, useState } from "react";
import type { ApiResult, WeatherSummary } from "./types";

type State = { key: string; data?: WeatherSummary; error?: string };

/**
 * Pide el resumen del clima a nuestro Route Handler /api/clima desde el
 * navegador. Guarda el resultado junto con la "llave" de la petición; así
 * `loading` se deriva (la llave actual todavía no tiene respuesta) y no hace
 * falta cambiar estado de forma síncrona dentro del efecto.
 */
export function useWeather(lat: number | null, lon: number | null) {
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState<State>({ key: "" });
  const key = lat === null || lon === null ? "" : `${lat},${lon}#${attempt}`;

  useEffect(() => {
    if (!key || lat === null || lon === null) return;
    const controller = new AbortController();

    fetch(`/api/clima?lat=${lat}&lon=${lon}`, { signal: controller.signal })
      .then(async (res) => {
        const body = (await res.json()) as ApiResult<WeatherSummary>;
        setState(body.ok ? { key, data: body.data } : { key, error: body.error });
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;
        setState({ key, error: err instanceof Error ? err.message : "No se pudo cargar el clima." });
      });

    return () => controller.abort();
  }, [key, lat, lon]);

  const current = state.key === key ? state : undefined;
  return {
    data: current?.data,
    error: current?.error,
    loading: Boolean(key) && !current,
    retry: () => setAttempt((n) => n + 1),
  };
}
