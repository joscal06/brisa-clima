/**
 * Utilidades puras (sin red) para interpretar los datos de Open-Meteo.
 * Se pueden usar tanto en Server Components como en Client Components.
 */

interface CodeInfo {
  label: string;
  day: string;
  night: string;
}

/** Códigos meteorológicos WMO que devuelve Open-Meteo en `weather_code`. */
const WMO: Record<number, CodeInfo> = {
  0: { label: "Despejado", day: "☀️", night: "🌙" },
  1: { label: "Mayormente despejado", day: "🌤️", night: "🌙" },
  2: { label: "Parcialmente nublado", day: "⛅", night: "☁️" },
  3: { label: "Nublado", day: "☁️", night: "☁️" },
  45: { label: "Niebla", day: "🌫️", night: "🌫️" },
  48: { label: "Niebla con escarcha", day: "🌫️", night: "🌫️" },
  51: { label: "Llovizna ligera", day: "🌦️", night: "🌧️" },
  53: { label: "Llovizna", day: "🌦️", night: "🌧️" },
  55: { label: "Llovizna intensa", day: "🌧️", night: "🌧️" },
  56: { label: "Llovizna helada", day: "🌧️", night: "🌧️" },
  57: { label: "Llovizna helada intensa", day: "🌧️", night: "🌧️" },
  61: { label: "Lluvia ligera", day: "🌦️", night: "🌧️" },
  63: { label: "Lluvia moderada", day: "🌧️", night: "🌧️" },
  65: { label: "Lluvia fuerte", day: "🌧️", night: "🌧️" },
  66: { label: "Lluvia helada", day: "🌧️", night: "🌧️" },
  67: { label: "Lluvia helada fuerte", day: "🌧️", night: "🌧️" },
  71: { label: "Nevada ligera", day: "🌨️", night: "🌨️" },
  73: { label: "Nevada", day: "🌨️", night: "🌨️" },
  75: { label: "Nevada fuerte", day: "❄️", night: "❄️" },
  77: { label: "Granizo fino", day: "🌨️", night: "🌨️" },
  80: { label: "Chubascos ligeros", day: "🌦️", night: "🌧️" },
  81: { label: "Chubascos", day: "🌧️", night: "🌧️" },
  82: { label: "Chubascos fuertes", day: "⛈️", night: "⛈️" },
  85: { label: "Chubascos de nieve", day: "🌨️", night: "🌨️" },
  86: { label: "Chubascos de nieve fuertes", day: "❄️", night: "❄️" },
  95: { label: "Tormenta eléctrica", day: "⛈️", night: "⛈️" },
  96: { label: "Tormenta con granizo", day: "⛈️", night: "⛈️" },
  99: { label: "Tormenta fuerte con granizo", day: "⛈️", night: "⛈️" },
};

export function describeCode(code: number, isDay = true) {
  const info = WMO[code] ?? { label: "Sin datos", day: "❔", night: "❔" };
  return { label: info.label, icon: isDay ? info.day : info.night };
}

/** Índice de calidad del aire (escala US AQI de la EPA). */
export function describeAqi(aqi: number) {
  if (aqi <= 50) return { label: "Buena", tone: "good" as const };
  if (aqi <= 100) return { label: "Moderada", tone: "fair" as const };
  if (aqi <= 150) return { label: "Dañina para grupos sensibles", tone: "poor" as const };
  if (aqi <= 200) return { label: "Dañina", tone: "bad" as const };
  if (aqi <= 300) return { label: "Muy dañina", tone: "bad" as const };
  return { label: "Peligrosa", tone: "bad" as const };
}

/** Índice UV según la OMS. */
export function describeUv(uv: number) {
  if (uv < 3) return "Bajo";
  if (uv < 6) return "Moderado";
  if (uv < 8) return "Alto";
  if (uv < 11) return "Muy alto";
  return "Extremo";
}

const DIRECCIONES = ["N", "NE", "E", "SE", "S", "SO", "O", "NO"];

export function windDirection(degrees: number) {
  return DIRECCIONES[Math.round(degrees / 45) % 8];
}

/**
 * Las horas de Open-Meteo llegan como "2026-12-02T14:00" ya en la hora
 * local del lugar (timezone=auto). Se formatean leyendo el texto, sin
 * convertir zonas horarias, para que servidor y navegador coincidan.
 */
export function formatHour(isoLocal: string) {
  const [, time] = isoLocal.split("T");
  const [h, m] = time.split(":").map(Number);
  const suffix = h < 12 ? "a. m." : "p. m.";
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return m === 0 ? `${h12} ${suffix}` : `${h12}:${String(m).padStart(2, "0")} ${suffix}`;
}

const DIAS = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"];
const MESES = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];

export function formatDay(isoDate: string, index?: number) {
  if (index === 0) return "Hoy";
  if (index === 1) return "Mañana";
  const [y, m, d] = isoDate.slice(0, 10).split("-").map(Number);
  const weekday = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
  return `${DIAS[weekday]} ${d} ${MESES[m - 1]}`;
}

export function round(n: number) {
  return Math.round(n);
}
