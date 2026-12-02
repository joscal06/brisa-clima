import { NextRequest } from "next/server";
import { getAirQuality, getForecast, getSummary, WeatherApiError } from "@/lib/open-meteo";
import type { ApiResult, AirQuality, Forecast, WeatherSummary } from "@/lib/types";

type ClimaResponse =
  | ApiResult<WeatherSummary>
  | ApiResult<{ forecast: Forecast; air: AirQuality | null }>;

function json(body: ClimaResponse, status = 200) {
  return Response.json(body, {
    status,
    headers: status === 200 ? { "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600" } : {},
  });
}

function parseCoord(value: string | null, limit: number) {
  if (value === null || value.trim() === "") return null;
  const n = Number(value);
  return Number.isFinite(n) && Math.abs(n) <= limit ? Math.round(n * 10000) / 10000 : null;
}

/**
 * GET /api/clima?lat=13.69&lon=-89.19            → resumen actual
 * GET /api/clima?lat=13.69&lon=-89.19&detalle=1  → pronóstico completo + calidad del aire
 */
export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const lat = parseCoord(searchParams.get("lat"), 90);
  const lon = parseCoord(searchParams.get("lon"), 180);

  if (lat === null || lon === null) {
    return json({ ok: false, error: "Parámetros inválidos: se esperan 'lat' (−90 a 90) y 'lon' (−180 a 180)." }, 400);
  }

  try {
    if (searchParams.get("detalle") === "1") {
      const [forecast, air] = await Promise.all([getForecast(lat, lon), getAirQuality(lat, lon)]);
      return json({ ok: true, data: { forecast, air } });
    }
    return json({ ok: true, data: await getSummary(lat, lon) });
  } catch (error) {
    const status = error instanceof WeatherApiError ? error.status : 500;
    const message = error instanceof Error ? error.message : "Error inesperado.";
    return json({ ok: false, error: message }, status);
  }
}
