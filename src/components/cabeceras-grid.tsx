import { CABECERAS, ZONAS } from "@/lib/departamentos";
import { getSummaries } from "@/lib/open-meteo";
import { round } from "@/lib/weather";
import { CityCard, CityCardSkeleton } from "./city-card";

/**
 * Server Component asíncrono: pide el clima de las 14 cabeceras en una sola
 * llamada a Open-Meteo y las agrupa por zona geográfica.
 */
export async function CabecerasGrid() {
  const summaries = await getSummaries(CABECERAS.map((c) => ({ lat: c.lat, lon: c.lon })));
  const rows = CABECERAS.map((c, i) => ({ ...c, summary: summaries[i] }));

  const hottest = rows.reduce((a, b) => (b.summary.current.temperature > a.summary.current.temperature ? b : a));
  const coolest = rows.reduce((a, b) => (b.summary.current.temperature < a.summary.current.temperature ? b : a));
  const rainiest = rows.reduce((a, b) =>
    b.summary.today.precipitationProbability > a.summary.today.precipitationProbability ? b : a,
  );
  const average = rows.reduce((sum, r) => sum + r.summary.current.temperature, 0) / rows.length;

  const highlights = [
    { label: "Promedio nacional", value: `${round(average)}°C`, detail: "14 cabeceras" },
    { label: "Más caluroso", value: `${round(hottest.summary.current.temperature)}°C`, detail: hottest.ciudad },
    { label: "Más fresco", value: `${round(coolest.summary.current.temperature)}°C`, detail: coolest.ciudad },
    {
      label: "Mayor prob. de lluvia",
      value: `${rainiest.summary.today.precipitationProbability}%`,
      detail: rainiest.ciudad,
    },
  ];

  return (
    <div className="flex flex-col gap-10">
      <section aria-label="Resumen del país" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {highlights.map((h) => (
          <div key={h.label} className="rounded-2xl border border-border bg-surface p-4">
            <p className="text-xs font-medium uppercase tracking-wide text-muted">{h.label}</p>
            <p className="mt-1 text-2xl font-semibold tabular-nums">{h.value}</p>
            <p className="truncate text-sm text-muted">{h.detail}</p>
          </div>
        ))}
      </section>

      {ZONAS.map((zona) => (
        <section key={zona} aria-labelledby={`zona-${zona}`}>
          <h2 id={`zona-${zona}`} className="mb-3 text-lg font-semibold">
            Zona {zona.toLowerCase()}
          </h2>
          <div className="grid grid-cols-1 gap-3 min-[420px]:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {rows
              .filter((r) => r.zona === zona)
              .map((r) => (
                <CityCard
                  key={r.slug}
                  href={`/ciudad/${r.slug}`}
                  title={r.ciudad}
                  subtitle={`Depto. de ${r.departamento}`}
                  summary={r.summary}
                />
              ))}
          </div>
        </section>
      ))}

      <p className="text-xs text-muted">
        Medición de Open-Meteo: {rows[0].summary.current.time.replace("T", " ")} (hora local). Los datos se
        refrescan cada 15 minutos.
      </p>
    </div>
  );
}

export function CabecerasGridSkeleton() {
  return (
    <div className="flex flex-col gap-10" role="status" aria-label="Cargando el clima de las cabeceras">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {Array.from({ length: 4 }, (_, i) => (
          <div key={i} className="skeleton h-24" />
        ))}
      </div>
      <div className="grid grid-cols-1 gap-3 min-[420px]:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
        {Array.from({ length: 8 }, (_, i) => (
          <CityCardSkeleton key={i} />
        ))}
      </div>
    </div>
  );
}
