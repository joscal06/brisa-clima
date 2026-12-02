/**
 * Configuración leída de variables de entorno (ver .env.example).
 *
 * Open-Meteo no exige clave para uso no comercial, por eso todas las
 * variables tienen valores por defecto. Si se define OPEN_METEO_API_KEY,
 * la app usa los servidores "customer-*" del plan comercial y añade la
 * clave en cada petición. Este módulo solo se importa desde el servidor,
 * así la clave nunca llega al navegador.
 */
import "server-only";

const apiKey = process.env.OPEN_METEO_API_KEY?.trim() || undefined;

function base(envValue: string | undefined, freeHost: string, paidHost: string) {
  const custom = envValue?.trim();
  if (custom) return custom.replace(/\/+$/, "");
  return apiKey ? paidHost : freeHost;
}

export const env = {
  apiKey,
  forecastUrl: base(
    process.env.OPEN_METEO_FORECAST_URL,
    "https://api.open-meteo.com",
    "https://customer-api.open-meteo.com",
  ),
  airQualityUrl: base(
    process.env.OPEN_METEO_AIR_QUALITY_URL,
    "https://air-quality-api.open-meteo.com",
    "https://customer-air-quality-api.open-meteo.com",
  ),
  geocodingUrl: base(
    process.env.OPEN_METEO_GEOCODING_URL,
    "https://geocoding-api.open-meteo.com",
    "https://customer-geocoding-api.open-meteo.com",
  ),
  /** Segundos que se reutiliza una respuesta del clima antes de pedirla otra vez. */
  revalidateSeconds: Number(process.env.WEATHER_REVALIDATE_SECONDS) || 900,
};
