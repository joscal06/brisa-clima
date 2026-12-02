/** Tipos compartidos entre servidor (Route Handlers, Server Components) y cliente. */

export interface CurrentWeather {
  time: string;
  temperature: number;
  apparentTemperature: number;
  humidity: number;
  precipitation: number;
  weatherCode: number;
  isDay: boolean;
  windSpeed: number;
  windDirection: number;
  uvIndex: number;
}

export interface HourPoint {
  time: string;
  temperature: number;
  precipitationProbability: number;
  weatherCode: number;
  isDay: boolean;
}

export interface DayForecast {
  date: string;
  weatherCode: number;
  max: number;
  min: number;
  precipitationProbability: number;
  precipitationSum: number;
  uvIndexMax: number;
  sunrise: string;
  sunset: string;
}

export interface Forecast {
  latitude: number;
  longitude: number;
  timezone: string;
  elevation: number;
  current: CurrentWeather;
  hourly: HourPoint[];
  daily: DayForecast[];
}

export interface AirQuality {
  usAqi: number;
  pm25: number;
  pm10: number;
}

/** Resumen ligero usado en tarjetas y en el comparador. */
export interface WeatherSummary {
  latitude: number;
  longitude: number;
  current: CurrentWeather;
  today: Pick<DayForecast, "max" | "min" | "precipitationProbability" | "uvIndexMax">;
}

export interface Place {
  id: number;
  name: string;
  admin1?: string;
  country?: string;
  countryCode?: string;
  latitude: number;
  longitude: number;
  elevation?: number;
  population?: number;
  timezone?: string;
}

/** Forma de las respuestas JSON de nuestros Route Handlers. */
export type ApiResult<T> = { ok: true; data: T } | { ok: false; error: string };
