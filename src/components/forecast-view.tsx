import Link from "next/link";
import { getAirQuality, getForecast } from "@/lib/open-meteo";
import type { Favorite } from "@/lib/use-favorites";
import { describeAqi, describeCode, describeUv, formatDay, formatHour, round, windDirection } from "@/lib/weather";
import { FavoriteButton } from "./favorite-button";
import { HourlyChart } from "./hourly-chart";

interface Props {
  title: string;
  subtitle: string;
  lat: number;
  lon: number;
  favorite: Favorite;
}

const AQI_TONE = {
  good: "bg-good-soft text-good",
  fair: "bg-warm-soft text-warm",
  poor: "bg-warm-soft text-warm",
  bad: "bg-bad-soft text-bad",
};

/**
 * Vista completa del pronóstico (Server Component asíncrono). Pide el
 * pronóstico y la calidad del aire en paralelo; solo el botón de favoritos
 * se hidrata en el cliente.
 */
export async function ForecastView({ title, subtitle, lat, lon, favorite }: Props) {
  const [forecast, air] = await Promise.all([getForecast(lat, lon), getAirQuality(lat, lon)]);
  const { current, daily, hourly } = forecast;
  const code = describeCode(current.weatherCode, current.isDay);
  const today = daily[0];
  const weekMax = Math.max(...daily.map((d) => d.max));
  const weekMin = Math.min(...daily.map((d) => d.min));
  const aqi = air ? describeAqi(air.usAqi) : null;

  const stats = [
    { label: "Sensación térmica", value: `${round(current.apparentTemperature)}°C` },
    { label: "Humedad", value: `${current.humidity}%` },
    { label: "Viento", value: `${round(current.windSpeed)} km/h ${windDirection(current.windDirection)}` },
    { label: "Índice UV", value: `${current.uvIndex.toFixed(1)} · ${describeUv(current.uvIndex)}` },
    { label: "Lluvia hoy", value: `${today.precipitationProbability}% · ${today.precipitationSum.toFixed(1)} mm` },
    {
      label: "Sol",
      value: today.sunrise ? `${formatHour(today.sunrise)} – ${formatHour(today.sunset)}` : "—",
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      <nav aria-label="Migas de pan" className="text-sm text-muted">
        <Link href="/" className="hover:text-accent">Inicio</Link> <span aria-hidden>/</span> {title}
      </nav>

      <section className="grid gap-4 rounded-3xl border border-border bg-surface p-5 shadow-sm sm:p-7 md:grid-cols-[1fr_auto]">
        <div className="flex flex-col gap-1">
          <p className="text-sm text-muted">{subtitle}</p>
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">{title}</h1>
          <div className="mt-3 flex items-center gap-4">
            <span className="text-6xl leading-none sm:text-7xl" role="img" aria-label={code.label}>
              {code.icon}
            </span>
            <div>
              <p className="text-5xl font-semibold tracking-tight tabular-nums sm:text-6xl">{round(current.temperature)}°C</p>
              <p className="text-muted">
                {code.label} · <span className="text-warm">↑{round(today.max)}°</span>{" "}
                <span className="text-accent">↓{round(today.min)}°</span>
              </p>
            </div>
          </div>
          <p className="mt-3 text-xs text-muted">
            Medición: {current.time.replace("T", " ")} (hora local, {forecast.timezone}) · Altitud {round(forecast.elevation)} m
          </p>
        </div>
        <div className="flex flex-col items-start gap-3 md:items-end">
          <FavoriteButton favorite={favorite} />
          {aqi && air && (
            <div className={`rounded-xl px-3 py-2 text-sm ${AQI_TONE[aqi.tone]}`}>
              <p className="font-semibold">Aire: {aqi.label}</p>
              <p className="text-xs opacity-80 tabular-nums">
                AQI {air.usAqi} · PM2.5 {air.pm25.toFixed(1)} µg/m³
              </p>
            </div>
          )}
        </div>
      </section>

      <section aria-label="Detalles actuales" className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6">
        {stats.map((s) => (
          <div key={s.label} className="rounded-2xl border border-border bg-surface p-4">
            <p className="text-xs text-muted">{s.label}</p>
            <p className="mt-1 font-semibold tabular-nums">{s.value}</p>
          </div>
        ))}
      </section>

      <section className="rounded-3xl border border-border bg-surface p-5 sm:p-6">
        <h2 className="mb-3 text-lg font-semibold">Próximas 24 horas</h2>
        <HourlyChart hours={hourly} />
      </section>

      <section className="rounded-3xl border border-border bg-surface p-5 sm:p-6">
        <h2 className="mb-3 text-lg font-semibold">Próximos 7 días</h2>
        <ul className="divide-y divide-border">
          {daily.map((d, i) => {
            const dc = describeCode(d.weatherCode);
            const left = ((d.min - weekMin) / Math.max(weekMax - weekMin, 1)) * 100;
            const width = ((d.max - d.min) / Math.max(weekMax - weekMin, 1)) * 100;
            return (
              <li key={d.date} className="grid grid-cols-[5.5rem_2rem_1fr] items-center gap-3 py-3 sm:grid-cols-[7rem_2rem_10rem_1fr_4rem]">
                <span className="font-medium">{formatDay(d.date, i)}</span>
                <span className="text-2xl" role="img" aria-label={dc.label}>{dc.icon}</span>
                <span className="hidden truncate text-sm text-muted sm:block">{dc.label}</span>
                <div className="flex items-center gap-2 text-sm tabular-nums">
                  <span className="w-8 text-right text-accent">{round(d.min)}°</span>
                  <div className="relative h-2 flex-1 rounded-full bg-surface-muted" aria-hidden>
                    <div
                      className="absolute inset-y-0 rounded-full bg-gradient-to-r from-accent to-warm"
                      style={{ left: `${left}%`, width: `${Math.max(width, 4)}%` }}
                    />
                  </div>
                  <span className="w-8 text-warm">{round(d.max)}°</span>
                </div>
                <span className="col-span-3 text-xs text-muted sm:col-span-1 sm:text-right">💧 {d.precipitationProbability}%</span>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}

export function ForecastSkeleton() {
  return (
    <div className="flex flex-col gap-6" role="status" aria-label="Cargando el pronóstico">
      <div className="skeleton h-4 w-40" />
      <div className="skeleton h-52 rounded-3xl" />
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6">
        {Array.from({ length: 6 }, (_, i) => (
          <div key={i} className="skeleton h-20" />
        ))}
      </div>
      <div className="skeleton h-64 rounded-3xl" />
      <div className="skeleton h-80 rounded-3xl" />
    </div>
  );
}
