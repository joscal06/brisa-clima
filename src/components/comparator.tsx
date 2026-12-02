"use client";

import Link from "next/link";
import { useId, useState } from "react";
import type { WeatherSummary } from "@/lib/types";
import { useFavorites, type Favorite } from "@/lib/use-favorites";
import { useWeather } from "@/lib/use-weather";
import { describeCode, describeUv, round, windDirection } from "@/lib/weather";

interface Metric {
  label: string;
  value: (w: WeatherSummary) => number;
  format: (w: WeatherSummary) => string;
  /** Qué valor se resalta: el mayor, el menor o ninguno. */
  highlight?: "max" | "min";
  hint?: string;
}

const METRICS: Metric[] = [
  { label: "Temperatura", value: (w) => w.current.temperature, format: (w) => `${round(w.current.temperature)}°C`, highlight: "max", hint: "más cálido" },
  { label: "Sensación térmica", value: (w) => w.current.apparentTemperature, format: (w) => `${round(w.current.apparentTemperature)}°C`, highlight: "max", hint: "más cálido" },
  { label: "Máxima de hoy", value: (w) => w.today.max, format: (w) => `${round(w.today.max)}°C` },
  { label: "Mínima de hoy", value: (w) => w.today.min, format: (w) => `${round(w.today.min)}°C`, highlight: "min", hint: "más fresco" },
  { label: "Humedad", value: (w) => w.current.humidity, format: (w) => `${w.current.humidity}%` },
  { label: "Prob. de lluvia hoy", value: (w) => w.today.precipitationProbability, format: (w) => `${w.today.precipitationProbability}%`, highlight: "max", hint: "más lluvioso" },
  { label: "Viento", value: (w) => w.current.windSpeed, format: (w) => `${round(w.current.windSpeed)} km/h ${windDirection(w.current.windDirection)}`, highlight: "max", hint: "más ventoso" },
  { label: "UV máximo hoy", value: (w) => w.today.uvIndexMax, format: (w) => `${w.today.uvIndexMax.toFixed(1)} (${describeUv(w.today.uvIndexMax)})` },
];

function Picker({
  label,
  value,
  onChange,
  groups,
}: {
  label: string;
  value: string;
  onChange: (key: string) => void;
  groups: { label: string; items: Favorite[] }[];
}) {
  const id = useId();
  return (
    <div className="flex flex-1 flex-col gap-1">
      <label htmlFor={id} className="text-xs font-medium uppercase tracking-wide text-muted">
        {label}
      </label>
      <select
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-12 rounded-xl border border-border bg-surface px-3 font-medium"
      >
        {groups
          .filter((g) => g.items.length > 0)
          .map((g) => (
            <optgroup key={g.label} label={g.label}>
              {g.items.map((o) => (
                <option key={o.key} value={o.key}>
                  {o.name}
                </option>
              ))}
            </optgroup>
          ))}
      </select>
    </div>
  );
}

function Header({ place, data, loading, error, retry }: { place?: Favorite; data?: WeatherSummary; loading: boolean; error?: string; retry: () => void }) {
  if (!place) return <div />;
  const code = data ? describeCode(data.current.weatherCode, data.current.isDay) : null;
  return (
    <div className="flex flex-col items-center gap-1 text-center">
      <Link href={place.href} className="font-semibold hover:text-accent">{place.name}</Link>
      {loading && <div className="skeleton mt-1 h-12 w-24" aria-label="Cargando" />}
      {error && (
        <button type="button" onClick={retry} className="text-sm text-bad underline" title={error}>
          Error · reintentar
        </button>
      )}
      {code && data && (
        <p className="flex items-center gap-1.5 text-2xl font-semibold tabular-nums sm:gap-2 sm:text-3xl">
          <span role="img" aria-label={code.label}>{code.icon}</span>
          {round(data.current.temperature)}°
        </p>
      )}
    </div>
  );
}

/** Comparador (Client Component): estado de la selección con useState y datos vía useWeather. */
export function Comparator({ cabeceras }: { cabeceras: Favorite[] }) {
  const { favorites } = useFavorites();
  const extras = favorites.filter((f) => !cabeceras.some((c) => c.key === f.key));
  const all = [...cabeceras, ...extras];

  const [aKey, setAKey] = useState("san-salvador");
  const [bKey, setBKey] = useState("san-miguel");
  const a = all.find((o) => o.key === aKey);
  const b = all.find((o) => o.key === bKey);

  const wa = useWeather(a?.lat ?? null, a?.lon ?? null);
  const wb = useWeather(b?.lat ?? null, b?.lon ?? null);

  const groups = [
    { label: "Cabeceras departamentales", items: cabeceras },
    { label: "Mis favoritos", items: extras },
  ];

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col items-stretch gap-3 rounded-2xl border border-border bg-surface p-4 sm:flex-row sm:items-end">
        <Picker label="Lugar A" value={aKey} onChange={setAKey} groups={groups} />
        <button
          type="button"
          onClick={() => {
            setAKey(bKey);
            setBKey(aKey);
          }}
          className="h-12 rounded-xl border border-border px-4 text-sm font-semibold hover:border-accent hover:text-accent"
          aria-label="Intercambiar lugares"
        >
          ⇄ <span className="sm:hidden">Intercambiar</span>
        </button>
        <Picker label="Lugar B" value={bKey} onChange={setBKey} groups={groups} />
      </div>

      {aKey === bKey && (
        <p className="rounded-xl bg-warm-soft p-3 text-sm text-warm">Elegiste el mismo lugar dos veces; cambia uno para comparar.</p>
      )}

      <div className="overflow-hidden rounded-2xl border border-border bg-surface">
        <div className="grid grid-cols-[1fr_1fr_1fr] items-end gap-2 border-b border-border bg-surface-muted p-4 sm:grid-cols-[12rem_1fr_1fr]">
          <span className="text-xs font-medium uppercase tracking-wide text-muted">Ahora</span>
          <Header place={a} {...wa} />
          <Header place={b} {...wb} />
        </div>
        <dl>
          {METRICS.map((m) => {
            const va = wa.data ? m.value(wa.data) : null;
            const vb = wb.data ? m.value(wb.data) : null;
            let winner: "a" | "b" | null = null;
            if (m.highlight && va !== null && vb !== null && va !== vb) {
              winner = (m.highlight === "max" ? va > vb : va < vb) ? "a" : "b";
            }
            const cell = (side: "a" | "b", w?: WeatherSummary) => (
              <dd
                className={`rounded-lg px-2 py-1 text-center tabular-nums ${winner === side ? "bg-accent-soft font-semibold text-accent" : ""}`}
                title={winner === side ? m.hint : undefined}
              >
                {w ? m.format(w) : "—"}
              </dd>
            );
            return (
              <div key={m.label} className="grid grid-cols-[1fr_1fr_1fr] items-center gap-2 border-b border-border px-4 py-2 text-sm last:border-0 sm:grid-cols-[12rem_1fr_1fr]">
                <dt className="text-muted">{m.label}</dt>
                {cell("a", wa.data)}
                {cell("b", wb.data)}
              </div>
            );
          })}
        </dl>
      </div>
      <p className="text-xs text-muted">Resaltado: el lugar más cálido, más fresco, más lluvioso o más ventoso según la fila.</p>
    </div>
  );
}
