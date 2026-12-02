/**
 * Cliente de servidor para Open-Meteo (pronóstico, calidad del aire y
 * geocodificación). Cada función usa "use cache" + cacheLife para que la
 * misma consulta se reutilice durante unos minutos y no se golpee la API
 * en cada visita (Cache Components de Next.js 16).
 */
import "server-only";
import { cacheLife } from "next/cache";
import { env } from "./env";
import type { AirQuality, Forecast, Place, WeatherSummary } from "./types";

export class WeatherApiError extends Error {
  constructor(message: string, readonly status = 502) {
    super(message);
    this.name = "WeatherApiError";
  }
}

const CURRENT_FIELDS = [
  "temperature_2m",
  "relative_humidity_2m",
  "apparent_temperature",
  "is_day",
  "precipitation",
  "weather_code",
  "wind_speed_10m",
  "wind_direction_10m",
  "uv_index",
].join(",");

async function request<T>(baseUrl: string, path: string, params: Record<string, string | number>) {
  const url = new URL(path, baseUrl);
  for (const [key, value] of Object.entries(params)) url.searchParams.set(key, String(value));
  if (env.apiKey) url.searchParams.set("apikey", env.apiKey);

  let res: Response;
  try {
    res = await fetch(url, { signal: AbortSignal.timeout(8000) });
  } catch {
    throw new WeatherApiError("No se pudo conectar con el servicio del clima.", 504);
  }
  if (!res.ok) {
    const body = (await res.json().catch(() => null)) as { reason?: string } | null;
    throw new WeatherApiError(body?.reason ?? `El servicio del clima respondió ${res.status}.`, res.status >= 500 ? 502 : 400);
  }
  return (await res.json()) as T;
}

function weatherLifetime() {
  cacheLife({ stale: 300, revalidate: env.revalidateSeconds, expire: 3600 });
}

// ---------- Respuestas crudas de Open-Meteo (solo lo que usamos) ----------

interface RawCurrent {
  time: string;
  temperature_2m: number;
  relative_humidity_2m: number;
  apparent_temperature: number;
  is_day: number;
  precipitation: number;
  weather_code: number;
  wind_speed_10m: number;
  wind_direction_10m: number;
  uv_index: number;
}

interface RawForecast {
  latitude: number;
  longitude: number;
  timezone: string;
  elevation: number;
  current: RawCurrent;
  hourly?: {
    time: string[];
    temperature_2m: number[];
    precipitation_probability: number[];
    weather_code: number[];
    is_day: number[];
  };
  daily: {
    time: string[];
    weather_code: number[];
    temperature_2m_max: number[];
    temperature_2m_min: number[];
    precipitation_probability_max: (number | null)[];
    precipitation_sum?: number[];
    uv_index_max: (number | null)[];
    sunrise?: string[];
    sunset?: string[];
  };
}

function mapCurrent(c: RawCurrent) {
  return {
    time: c.time,
    temperature: c.temperature_2m,
    apparentTemperature: c.apparent_temperature,
    humidity: c.relative_humidity_2m,
    precipitation: c.precipitation,
    weatherCode: c.weather_code,
    isDay: c.is_day === 1,
    windSpeed: c.wind_speed_10m,
    windDirection: c.wind_direction_10m,
    uvIndex: c.uv_index ?? 0,
  };
}

function mapSummary(raw: RawForecast): WeatherSummary {
  return {
    latitude: raw.latitude,
    longitude: raw.longitude,
    current: mapCurrent(raw.current),
    today: {
      max: raw.daily.temperature_2m_max[0],
      min: raw.daily.temperature_2m_min[0],
      precipitationProbability: raw.daily.precipitation_probability_max[0] ?? 0,
      uvIndexMax: raw.daily.uv_index_max[0] ?? 0,
    },
  };
}

// ---------------------------- Funciones públicas ----------------------------

const SUMMARY_DAILY = "weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,uv_index_max";

/** Resumen actual de varios puntos en UNA sola petición (Open-Meteo acepta listas). */
export async function getSummaries(points: { lat: number; lon: number }[]): Promise<WeatherSummary[]> {
  "use cache";
  weatherLifetime();
  if (points.length === 0) return [];

  const raw = await request<RawForecast | RawForecast[]>(env.forecastUrl, "/v1/forecast", {
    latitude: points.map((p) => p.lat).join(","),
    longitude: points.map((p) => p.lon).join(","),
    current: CURRENT_FIELDS,
    daily: SUMMARY_DAILY,
    forecast_days: 1,
    timezone: "auto",
  });
  const list = Array.isArray(raw) ? raw : [raw];
  return list.map(mapSummary);
}

export async function getSummary(lat: number, lon: number): Promise<WeatherSummary> {
  const [summary] = await getSummaries([{ lat, lon }]);
  return summary;
}

/** Pronóstico completo: condiciones actuales, próximas 24 horas y 7 días. */
export async function getForecast(lat: number, lon: number): Promise<Forecast> {
  "use cache";
  weatherLifetime();

  const raw = await request<RawForecast>(env.forecastUrl, "/v1/forecast", {
    latitude: lat,
    longitude: lon,
    current: CURRENT_FIELDS,
    hourly: "temperature_2m,precipitation_probability,weather_code,is_day",
    forecast_hours: 24,
    daily: `${SUMMARY_DAILY},precipitation_sum,sunrise,sunset`,
    forecast_days: 7,
    timezone: "auto",
  });

  const h = raw.hourly!;
  const d = raw.daily;
  return {
    latitude: raw.latitude,
    longitude: raw.longitude,
    timezone: raw.timezone,
    elevation: raw.elevation,
    current: mapCurrent(raw.current),
    hourly: h.time.map((time, i) => ({
      time,
      temperature: h.temperature_2m[i],
      precipitationProbability: h.precipitation_probability[i] ?? 0,
      weatherCode: h.weather_code[i],
      isDay: h.is_day[i] === 1,
    })),
    daily: d.time.map((date, i) => ({
      date,
      weatherCode: d.weather_code[i],
      max: d.temperature_2m_max[i],
      min: d.temperature_2m_min[i],
      precipitationProbability: d.precipitation_probability_max[i] ?? 0,
      precipitationSum: d.precipitation_sum?.[i] ?? 0,
      uvIndexMax: d.uv_index_max[i] ?? 0,
      sunrise: d.sunrise?.[i] ?? "",
      sunset: d.sunset?.[i] ?? "",
    })),
  };
}

/** Calidad del aire. Si este servicio falla, la página sigue funcionando sin el dato. */
export async function getAirQuality(lat: number, lon: number): Promise<AirQuality | null> {
  "use cache";
  weatherLifetime();
  try {
    const raw = await request<{ current: { us_aqi: number; pm2_5: number; pm10: number } }>(
      env.airQualityUrl,
      "/v1/air-quality",
      { latitude: lat, longitude: lon, current: "us_aqi,pm2_5,pm10", timezone: "auto" },
    );
    return { usAqi: raw.current.us_aqi, pm25: raw.current.pm2_5, pm10: raw.current.pm10 };
  } catch {
    return null;
  }
}

interface RawPlace {
  id: number;
  name: string;
  admin1?: string;
  country?: string;
  country_code?: string;
  latitude: number;
  longitude: number;
  elevation?: number;
  population?: number;
  timezone?: string;
}

function mapPlace(p: RawPlace): Place {
  return {
    id: p.id,
    name: p.name,
    admin1: p.admin1?.replace(/^Departamento de /, ""),
    country: p.country,
    countryCode: p.country_code,
    latitude: p.latitude,
    longitude: p.longitude,
    elevation: p.elevation,
    population: p.population,
    timezone: p.timezone,
  };
}

/** Busca lugares por nombre. `countryCode` opcional (ej. "SV") filtra por país. */
export async function searchPlaces(query: string, countryCode?: string): Promise<Place[]> {
  "use cache";
  cacheLife("days");
  const params: Record<string, string | number> = { name: query, count: 10, language: "es", format: "json" };
  if (countryCode) params.countryCode = countryCode;
  const raw = await request<{ results?: RawPlace[] }>(env.geocodingUrl, "/v1/search", params);
  return (raw.results ?? []).map(mapPlace);
}

/** Obtiene un lugar por su identificador de GeoNames. Devuelve null si no existe. */
export async function getPlace(id: number): Promise<Place | null> {
  "use cache";
  cacheLife("days");
  try {
    const raw = await request<RawPlace>(env.geocodingUrl, "/v1/get", { id, language: "es" });
    return raw?.id ? mapPlace(raw) : null;
  } catch (error) {
    if (error instanceof WeatherApiError && error.status === 400) return null;
    throw error;
  }
}
